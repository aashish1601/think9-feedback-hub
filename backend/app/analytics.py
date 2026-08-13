import numpy as np
from sklearn.cluster import DBSCAN
from typing import List, Dict, Any
from collections import Counter
from datetime import datetime

def cluster_embeddings(embeddings: List[List[float]], eps: float = 0.25, min_samples: int = 2) -> List[int]:
    """
    Clusters embeddings using DBSCAN with cosine metric.
    Returns list of labels. -1 is noise.
    """
    if embeddings is None or len(embeddings) == 0 or len(embeddings) < min_samples:
        return [-1] * len(embeddings) if embeddings else []
        
    X = np.array(embeddings)
    db = DBSCAN(eps=eps, min_samples=min_samples, metric='cosine').fit(X)
    return db.labels_.tolist()

def detect_emerging_issues(feedbacks: List[Dict[str, Any]]) -> bool:
    """
    A simple heuristic for an emerging issue:
    Check if a high percentage of feedbacks in this cluster are recent (e.g., last 7 days).
    """
    if not feedbacks:
        return False
        
    recent_count = 0
    now = datetime.now()
    
    for fb in feedbacks:
        date_str = fb.get('date')
        if date_str:
            try:
                # Try simple ISO parse
                fb_date = datetime.fromisoformat(date_str.replace("Z", "+00:00").split("T")[0])
                if (now - fb_date).days <= 7:
                    recent_count += 1
            except Exception:
                pass
                
    # If more than 50% are recent, or just return True if cluster grows fast
    if len(feedbacks) >= 2 and recent_count >= len(feedbacks) * 0.5:
        return True
    return False

def check_cross_brand(feedbacks: List[Dict[str, Any]]) -> bool:
    """
    Returns True if the cluster contains feedbacks from more than 1 distinct brand.
    """
    brands = set(fb.get('brand') for fb in feedbacks if fb.get('brand'))
    return len(brands) > 1

def calculate_priority_score(feedbacks: List[Dict[str, Any]]) -> float:
    """
    Calculates a priority score (0-100) for a cluster.
    """
    if not feedbacks:
        return 0.0
        
    size = len(feedbacks)
    
    severity_map = {"High": 3, "Medium": 2, "Low": 1}
    total_severity = sum(severity_map.get(fb.get('severity', 'Low'), 1) for fb in feedbacks)
    avg_severity = total_severity / size
    
    total_urgency = sum(fb.get('urgency_score', 0.0) for fb in feedbacks)
    avg_urgency = total_urgency / size
    
    # Size factor: cap at 20 feedbacks for max size score (0-40 points)
    size_score = min(size / 20.0 * 40.0, 40.0)
    
    # Severity score: up to 30 points
    sev_score = (avg_severity / 3.0) * 30.0
    
    # Urgency score: up to 30 points (assuming urgency is 0-10)
    urg_score = (avg_urgency / 10.0) * 30.0
    
    return round(size_score + sev_score + urg_score, 2)
