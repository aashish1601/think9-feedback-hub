import os
import io
from typing import List
import pandas as pd
from fastapi import FastAPI, Depends, UploadFile, File, BackgroundTasks, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.database import engine, Base, get_db, chroma_client
from app import models, schemas
from app.ai_service import extract_feedback_batch, generate_embeddings, generate_hypothesis_and_actions
from app.analytics import cluster_embeddings, detect_emerging_issues, check_cross_brand, calculate_priority_score

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Think9 Feedback Hub API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ChromaDB collection
collection = chroma_client.get_or_create_collection(name="feedbacks")

@app.get("/api/health")
def health_check():
    return {"status": "healthy", "version": "1.1.0"}

class StatusUpdate(BaseModel):
    status: str

def process_csv_upload(file_content: bytes, db: Session):
    try:
        df = pd.read_csv(io.BytesIO(file_content))
    except Exception as e:
        print(f"Error reading CSV: {e}")
        return

    feedbacks = []
    for _, row in df.iterrows():
        fb = models.Feedback(
            text=str(row.get('text', '')),
            brand=str(row.get('brand', '')),
            source=str(row.get('source', '')),
            date=str(row.get('date', ''))
        )
        db.add(fb)
        db.commit()
        db.refresh(fb)
        feedbacks.append(fb)
        
    # Batch processing with Gemini
    batch_size = 20
    for i in range(0, len(feedbacks), batch_size):
        batch = feedbacks[i:i+batch_size]
        batch_dicts = [{"id": fb.id, "text": fb.text, "brand": fb.brand} for fb in batch]
        
        try:
            enriched = extract_feedback_batch(batch_dicts)
            for item in enriched:
                fb = db.query(models.Feedback).filter(models.Feedback.id == item["id"]).first()
                if fb:
                    fb.issue = item.get("issue")
                    fb.topic = item.get("topic")
                    fb.severity = item.get("severity")
                    fb.urgency_score = float(item.get("urgency_score", 0.0))
                    fb.confidence_score = float(item.get("confidence_score", 0.0))
                    fb.is_growth_opportunity = bool(item.get("is_growth_opportunity", False))
            db.commit()
        except Exception as e:
            print(f"Error enriching batch: {e}")
            
    # generate embeddings
    texts = [fb.text for fb in feedbacks]
    ids = [str(fb.id) for fb in feedbacks]
    try:
        embeddings = generate_embeddings(texts)
        collection.add(
            embeddings=embeddings,
            documents=texts,
            ids=ids,
            metadatas=[{"id": fb.id, "brand": fb.brand} for fb in feedbacks]
        )
    except Exception as e:
        print(f"Error generating embeddings: {e}")
        
    # Run clustering
    run_clustering(db)

def run_clustering(db: Session):
    all_fbs = db.query(models.Feedback).all()
    if not all_fbs:
        return
        
    ids = [str(fb.id) for fb in all_fbs]
    results = collection.get(ids=ids, include=["embeddings"])
    if not results or results.get('embeddings') is None or len(results['embeddings']) == 0:
        return
        
    embeddings = results['embeddings']
    labels = cluster_embeddings(embeddings)
    
    # Clear old clusters for MVP simplicity
    db.query(models.ActionRecommendation).delete()
    db.query(models.Cluster).delete()
    
    # Detach old cluster_ids
    for fb in all_fbs:
        fb.cluster_id = None
    db.commit()
    
    cluster_map = {}
    for i, label in enumerate(labels):
        if label == -1:
            continue
            
        fb_id = int(ids[i])
        fb = db.query(models.Feedback).filter(models.Feedback.id == fb_id).first()
        if not fb:
            continue
            
        if label not in cluster_map:
            cluster_map[label] = []
        cluster_map[label].append(fb)
        
    for label, cluster_fbs in cluster_map.items():
        fb_dicts = [{"id": f.id, "brand": f.brand, "date": f.date, "severity": f.severity, "urgency_score": f.urgency_score} for f in cluster_fbs]
        
        is_emerging = detect_emerging_issues(fb_dicts)
        is_cross = check_cross_brand(fb_dicts)
        priority = calculate_priority_score(fb_dicts)
        
        issues = [f.issue for f in cluster_fbs if f.issue]
        title = max(set(issues), key=issues.count) if issues else f"Issue Cluster {label}"
        
        cluster = models.Cluster(
            title=title,
            description=f"Cluster containing {len(cluster_fbs)} feedbacks.",
            is_emerging=is_emerging,
            is_cross_brand=is_cross,
            priority_score=priority
        )
        db.add(cluster)
        db.commit()
        db.refresh(cluster)
        
        for f in cluster_fbs:
            f.cluster_id = cluster.id
        db.commit()
        
        if priority > 30:
            evidence_texts = [f.text for f in cluster_fbs[:10]]
            try:
                insight = generate_hypothesis_and_actions(title, evidence_texts)
                action = models.ActionRecommendation(
                    cluster_id=cluster.id,
                    hypothesis=insight.get("hypothesis", "No hypothesis generated"),
                    recommended_action=insight.get("recommended_action", "No action recommended"),
                    confidence_score=float(insight.get("confidence_score", 0.0)),
                    status="Pending"
                )
                db.add(action)
                db.commit()
            except Exception as e:
                print(f"Error generating insight for cluster {cluster.id}: {e}")

@app.post("/api/upload")
async def upload_csv(background_tasks: BackgroundTasks, file: UploadFile = File(...), db: Session = Depends(get_db)):
    content = await file.read()
    background_tasks.add_task(process_csv_upload, content, db)
    return {"message": "Upload successful. Processing in background."}

@app.get("/api/dashboard/stats")
def get_stats(db: Session = Depends(get_db)):
    total_feedback = db.query(models.Feedback).count()
    growth_opps = db.query(models.Feedback).filter(models.Feedback.is_growth_opportunity == True).count()
    total_clusters = db.query(models.Cluster).count()
    emerging_issues = db.query(models.Cluster).filter(models.Cluster.is_emerging == True).count()
    urgent_alerts = db.query(models.Feedback).filter(models.Feedback.severity == "High").count()
    
    return {
        "total_feedback": total_feedback,
        "growth_opportunities": growth_opps,
        "total_clusters": total_clusters,
        "emerging_issues": emerging_issues,
        "urgent_alerts": urgent_alerts
    }

@app.get("/api/issues")
def get_issues(db: Session = Depends(get_db)):
    clusters = db.query(models.Cluster).order_by(models.Cluster.priority_score.desc()).all()
    return clusters

@app.get("/api/issues/{issue_id}")
def get_issue(issue_id: int, db: Session = Depends(get_db)):
    cluster = db.query(models.Cluster).filter(models.Cluster.id == issue_id).first()
    if not cluster:
        raise HTTPException(status_code=404, detail="Issue not found")
    feedbacks = db.query(models.Feedback).filter(models.Feedback.cluster_id == issue_id).all()
    action = db.query(models.ActionRecommendation).filter(models.ActionRecommendation.cluster_id == issue_id).first()
    
    return {
        "cluster": cluster,
        "feedbacks": feedbacks,
        "action": action
    }

@app.get("/api/actions")
def get_actions(db: Session = Depends(get_db)):
    actions = db.query(models.ActionRecommendation).all()
    result = []
    for action in actions:
        result.append({
            "id": action.id,
            "cluster_title": action.cluster.title if action.cluster else "Unknown",
            "hypothesis": action.hypothesis,
            "recommended_action": action.recommended_action,
            "confidence_score": action.confidence_score,
            "status": action.status,
            "created_at": action.created_at
        })
    return result

@app.put("/api/actions/{action_id}/status")
def update_action_status(action_id: int, update: StatusUpdate, db: Session = Depends(get_db)):
    action = db.query(models.ActionRecommendation).filter(models.ActionRecommendation.id == action_id).first()
    if not action:
        raise HTTPException(status_code=404, detail="Action not found")
    if update.status not in ["Pending", "Approved", "Rejected"]:
        raise HTTPException(status_code=400, detail="Invalid status")
        
    action.status = update.status
    db.commit()
    return {"message": "Status updated", "status": action.status}
