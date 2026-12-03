from pydantic import BaseModel, ConfigDict, EmailStr, Field
from typing import Optional, List, Dict, Any
from datetime import datetime, date
from enum import Enum


class ProfileBase(BaseModel):
    email: Optional[EmailStr] = None
    display_name: Optional[str] = Field(None, max_length=100)
    avatar_url: Optional[str] = None
    bio: Optional[str] = None
    slug: Optional[str] = Field(None, max_length=100)
    projects: Optional[List[Dict[str, Any]]] = None


class ProfileResponse(ProfileBase):
    id: str
    goal_role: Optional[str] = None
    goal_company: Optional[str] = None
    xp: int = 0
    streak: int = 0
    streak_freeze: int = 0
    hearts: int = 5
    league: str = "bronze"
    last_login_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class GoalUpdate(BaseModel):
    goal_role: Optional[str] = Field(None, max_length=100)
    goal_company: Optional[str] = Field(None, max_length=100)
    target_role: Optional[str] = Field(None, max_length=100)
    company: Optional[str] = Field(None, max_length=100)


class SkillCreate(BaseModel):
    name: str = Field(..., max_length=100)
    category: Optional[str] = Field(None, max_length=50)
    level: int = Field(0, ge=0, le=100)
    source: str = Field("manual", pattern="^(manual|assessment|resume|ai_suggested)$")


class SkillResponse(SkillCreate):
    id: int
    user_id: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class CertificationCreate(BaseModel):
    name: str = Field(..., max_length=200)
    issuer: Optional[str] = Field(None, max_length=200)
    certificate_url: Optional[str] = None
    issue_date: Optional[date] = None
    expiry_date: Optional[date] = None


class CertificationResponse(CertificationCreate):
    id: int
    user_id: str
    verification_status: str = "pending"
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AssessmentStart(BaseModel):
    topic: str = Field(..., max_length=100)
    total_questions: int = Field(10, ge=1, le=50)
    difficulty: Optional[int] = Field(None, ge=1, le=5)


class AnswerSubmit(BaseModel):
    assessment_id: Optional[str] = None
    question_id: int
    user_answer: str
    time_taken_seconds: Optional[int] = Field(None, ge=0)


class GameSubmit(BaseModel):
    assessment_id: str
    answers: List[AnswerSubmit]


class GameResult(BaseModel):
    assessment_id: str
    score: int
    total_questions: int
    percentage: float
    xp_gained: int
    correct_answers: List[Dict[str, Any]]
    wrong_answers: List[Dict[str, Any]]


class RoadmapStepBase(BaseModel):
    title: str = Field(..., max_length=200)
    description: Optional[str] = None
    skill_name: Optional[str] = Field(None, max_length=100)
    estimated_hours: Optional[float] = Field(None, ge=0.5, le=100)


class RoadmapStep(RoadmapStepBase):
    order_index: int
    lesson_id: Optional[int] = None
    status: str = "not_started"


class RoadmapStepResponse(RoadmapStep):
    id: int
    roadmap_id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class JobResearchRequest(BaseModel):
    company: str = Field(..., max_length=200)
    role: str = Field(..., max_length=200)


class MatchResponse(BaseModel):
    percent: float
    matched: List[Dict[str, Any]]
    missing: List[Dict[str, Any]]
    breakdown: List[Dict[str, Any]]
    sources: List[Dict[str, Any]] = []
    degraded: bool = False


class MentorChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=5000)
    session_id: Optional[str] = None


class InterviewStart(BaseModel):
    role: str = Field(..., max_length=100)
    question_count: int = Field(5, ge=3, le=20)
    difficulty: Optional[int] = Field(None, ge=1, le=5)


class InterviewAnswer(BaseModel):
    question_index: int
    answer: str = Field(..., min_length=1)


class CatalogItem(BaseModel):
    skill_name: str
    title: str
    difficulty: Optional[int] = None
    estimated_minutes: Optional[int] = None
    topic: str


class NotificationResponse(BaseModel):
    id: int
    type: str
    title: str
    message: str
    read: bool
    action_url: Optional[str] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class GamificationResponse(BaseModel):
    xp: int
    streak: int
    streak_freeze: int
    hearts: int
    league: str
    daily_goal_progress: Dict[str, Any]
    recent_badges: List[Dict[str, Any]]
    next_milestone: Optional[Dict[str, Any]] = None


class DailyGoalProgress(BaseModel):
    activities_today: int
    goal: int = 5
    completed: bool
    activities: List[Dict[str, str]]


class UsageResponse(BaseModel):
    feature: str
    provider: str
    model: str
    prompt_tokens: int
    completion_tokens: int
    total_tokens: int
    success: bool
    cached: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class HealthResponse(BaseModel):
    status: str
    app_name: str
    version: str = "1.0.0"


class PublicProfileResponse(BaseModel):
    display_name: Optional[str] = None
    avatar_url: Optional[str] = None
    bio: Optional[str] = None
    goal_role: Optional[str] = None
    xp: int = 0
    league: str = "bronze"
    badge_count: int = 0
    skill_count: int = 0
    projects: List[Dict[str, Any]] = Field(default_factory=list)
    skills: List[Dict[str, Any]] = Field(default_factory=list)
    certifications: List[Dict[str, Any]] = Field(default_factory=list)
    badges: List[Dict[str, Any]] = Field(default_factory=list)
    streak: int = 0
    slug: Optional[str] = None
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)
