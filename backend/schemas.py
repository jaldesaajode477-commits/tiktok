"""
Pydantic schemas for request/response validation
"""
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime

# Auth Schemas
class UserCreate(BaseModel):
    email: EmailStr
    username: str = Field(..., min_length=3, max_length=50)
    password: str = Field(..., min_length=6)

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: int
    email: str
    username: str
    created_at: datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

# Social Account Schemas
class SocialAccountCreate(BaseModel):
    platform: str = Field(..., pattern="^(tiktok|instagram)$")
    username: str

class SocialAccountResponse(BaseModel):
    id: int
    user_id: int
    platform: str
    username: str
    connected: bool
    created_at: datetime

    class Config:
        from_attributes = True

# Contact Schemas
class ContactCreate(BaseModel):
    name: str = Field(..., min_length=1)
    username: str = Field(..., min_length=1)
    platform: str = Field(..., pattern="^(tiktok|instagram|both)$")
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    tags: Optional[str] = None
    notes: Optional[str] = None

class ContactUpdate(BaseModel):
    name: Optional[str] = None
    username: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    tags: Optional[str] = None
    notes: Optional[str] = None
    status: Optional[str] = None

class ContactResponse(BaseModel):
    id: int
    user_id: int
    name: str
    username: str
    platform: str
    email: Optional[str]
    phone: Optional[str]
    tags: Optional[str]
    notes: Optional[str]
    status: str
    created_at: datetime

    class Config:
        from_attributes = True

# Campaign Schemas
class CampaignCreate(BaseModel):
    name: str = Field(..., min_length=1)
    description: Optional[str] = None
    platform: str = Field(..., pattern="^(tiktok|instagram|both)$")
    campaign_type: str = Field(..., pattern="^(outreach|followup|promotional|nurture)$")
    message_template: Optional[str] = None
    scheduled_at: Optional[datetime] = None
    daily_limit: int = Field(default=50, ge=1, le=500)
    monthly_limit: int = Field(default=1000, ge=1, le=10000)

class CampaignUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    platform: Optional[str] = None
    campaign_type: Optional[str] = None
    message_template: Optional[str] = None
    scheduled_at: Optional[datetime] = None
    daily_limit: Optional[int] = None
    monthly_limit: Optional[int] = None
    status: Optional[str] = None

class CampaignResponse(BaseModel):
    id: int
    user_id: int
    name: str
    description: Optional[str]
    platform: str
    campaign_type: str
    status: str
    message_template: Optional[str]
    scheduled_at: Optional[datetime]
    daily_limit: int
    monthly_limit: int
    messages_sent: int
    created_at: datetime

    class Config:
        from_attributes = True

# Message Schemas
class MessageCreate(BaseModel):
    campaign_id: Optional[int] = None
    contact_id: int
    content: str = Field(..., min_length=1)
    platform: str = Field(..., pattern="^(tiktok|instagram)$")

class MessageResponse(BaseModel):
    id: int
    campaign_id: Optional[int]
    contact_id: int
    content: str
    platform: str
    status: str
    sent_at: Optional[datetime]
    delivered_at: Optional[datetime]
    read_at: Optional[datetime]
    response_received: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True

# Template Schemas
class TemplateCreate(BaseModel):
    name: str = Field(..., min_length=1)
    content: str = Field(..., min_length=1)
    category: Optional[str] = None

class TemplateUpdate(BaseModel):
    name: Optional[str] = None
    content: Optional[str] = None
    category: Optional[str] = None

class TemplateResponse(BaseModel):
    id: int
    user_id: int
    name: str
    content: str
    category: Optional[str]
    is_default: bool
    created_at: datetime

    class Config:
        from_attributes = True

# AI Generation Schemas
class AIGenerateRequest(BaseModel):
    template_type: str = Field(..., pattern="^(outreach|followup|promotional|nurture|custom)$")
    tone: str = Field(default="professional", pattern="^(professional|casual|friendly)$")
    name: Optional[str] = None
    product: Optional[str] = None
    benefit: Optional[str] = None
    custom_field: Optional[str] = None
    platform: str = Field(default="instagram", pattern="^(tiktok|instagram)$")

class AIGenerateResponse(BaseModel):
    messages: List[str]
    suggestions: Optional[List[str]] = None

# Analytics Schemas
class AnalyticsResponse(BaseModel):
    total_messages_sent: int
    total_messages_delivered: int
    total_messages_read: int
    total_responses: int
    total_conversions: int
    response_rate: float
    conversion_rate: float
    messages_by_date: List[dict]
    messages_by_platform: dict

class DashboardStats(BaseModel):
    total_messages_sent: int
    response_rate: float
    conversion_rate: int
    active_campaigns: int
    total_contacts: int
    recent_activity: List[dict]

# Bulk Message Schemas
class BulkMessageRequest(BaseModel):
    campaign_id: int
    contact_ids: List[int]
    message_template: str

class BulkMessageResponse(BaseModel):
    total: int
    sent: int
    failed: int
    status: str
