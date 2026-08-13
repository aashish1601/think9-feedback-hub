from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class FeedbackBase(BaseModel):
    text: str
    brand: Optional[str] = None
    source: Optional[str] = None
    date: Optional[str] = None

class FeedbackCreate(FeedbackBase):
    pass

class FeedbackResponse(FeedbackBase):
    id: int
    issue: Optional[str] = None
    topic: Optional[str] = None
    severity: Optional[str] = None
    urgency_score: float = 0.0
    confidence_score: float = 0.0
    is_growth_opportunity: bool = False
    cluster_id: Optional[int] = None

    class Config:
        from_attributes = True

class ClusterResponse(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    is_emerging: bool
    is_cross_brand: bool
    priority_score: float
    created_at: datetime
    feedbacks: Optional[List[FeedbackResponse]] = None

    class Config:
        from_attributes = True

class ActionRecommendationResponse(BaseModel):
    id: int
    cluster_id: int
    hypothesis: str
    recommended_action: str
    confidence_score: float
    status: str
    created_at: datetime
    
    class Config:
        from_attributes = True
