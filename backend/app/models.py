from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database import Base

class Feedback(Base):
    __tablename__ = "feedbacks"

    id = Column(Integer, primary_key=True, index=True)
    text = Column(String, nullable=False)
    brand = Column(String, nullable=True)
    source = Column(String, nullable=True)
    date = Column(String, nullable=True)
    
    # AI extracted fields
    issue = Column(String, nullable=True)
    topic = Column(String, nullable=True)
    severity = Column(String, nullable=True) # Low, Medium, High
    urgency_score = Column(Float, default=0.0)
    confidence_score = Column(Float, default=0.0) # 0-100%
    is_growth_opportunity = Column(Boolean, default=False)

    cluster_id = Column(Integer, ForeignKey("clusters.id"), nullable=True)

class Cluster(Base):
    __tablename__ = "clusters"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(String, nullable=True)
    is_emerging = Column(Boolean, default=False)
    is_cross_brand = Column(Boolean, default=False)
    priority_score = Column(Float, default=0.0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    feedbacks = relationship("Feedback", backref="cluster")

class ActionRecommendation(Base):
    __tablename__ = "action_recommendations"

    id = Column(Integer, primary_key=True, index=True)
    cluster_id = Column(Integer, ForeignKey("clusters.id"))
    hypothesis = Column(String, nullable=False)
    recommended_action = Column(String, nullable=False)
    confidence_score = Column(Float, default=0.0)
    status = Column(String, default="Pending") # Pending, Approved, Rejected
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    cluster = relationship("Cluster")
