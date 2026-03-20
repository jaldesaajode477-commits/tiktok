"""
Database models for the SocialAI application
"""
from datetime import datetime
from typing import Optional, List
from dataclasses import dataclass

@dataclass
class User:
    id: int
    email: str
    username: str
    password_hash: str
    created_at: datetime = None

@dataclass
class SocialAccount:
    id: int
    user_id: int
    platform: str
    username: str
    access_token: Optional[str]
    connected: bool
    created_at: datetime = None

@dataclass
class Contact:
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
    created_at: datetime = None

@dataclass
class Campaign:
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
    created_at: datetime = None

@dataclass
class Message:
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
    created_at: datetime = None

@dataclass
class Template:
    id: int
    user_id: int
    name: str
    content: str
    category: Optional[str]
    is_default: bool
    created_at: datetime = None

@dataclass
class Analytics:
    id: int
    user_id: int
    date: datetime
    messages_sent: int
    messages_delivered: int
    messages_read: int
    responses_received: int
    conversions: int
