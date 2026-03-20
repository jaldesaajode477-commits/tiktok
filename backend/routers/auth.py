"""
Authentication API endpoints
"""
import sqlite3
from datetime import datetime
from typing import Optional
from fastapi import APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import hashlib
import secrets

from database import get_db_connection
from schemas import UserCreate, UserLogin, UserResponse, Token

router = APIRouter(prefix="/api/auth", tags=["Authentication"])
security = HTTPBearer()

tokens = {}


def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()


def create_access_token(user_id: int) -> str:
    token = secrets.token_urlsafe(32)
    tokens[token] = {"user_id": user_id, "created_at": datetime.now()}
    return token


def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)) -> int:
    token = credentials.credentials
    if token not in tokens:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
        )
    return tokens[token]["user_id"]


@router.post("/register", response_model=UserResponse)
async def register(user: UserCreate):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("SELECT id FROM users WHERE email = ? OR username = ?", 
                   (user.email, user.username))
    if cursor.fetchone():
        conn.close()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this email or username already exists",
        )
    
    password_hash = hash_password(user.password)
    cursor.execute(
        "INSERT INTO users (email, username, password_hash) VALUES (?, ?, ?)",
        (user.email, user.username, password_hash)
    )
    conn.commit()
    
    user_id = cursor.lastrowid
    
    default_templates = [
        ("Cold Outreach", "Hi {{name}}! I came across your profile and thought you'd be interested in {{product}}. {{benefit}} Would you like to learn more?", "outreach"),
        ("Follow Up", "Hi {{name}}, just following up on my previous message. Let me know if you have any questions!", "followup"),
        ("Promotional", "Hi {{name}}! 🎉 Check out {{product}} - {{benefit}}! Don't miss out!", "promotional"),
        ("Nurture", "Hi {{name}}! Thanks for your interest in {{product}}. {{benefit}} Let me know if you need anything!", "nurture"),
    ]
    
    for name, content, category in default_templates:
        cursor.execute(
            "INSERT INTO templates (user_id, name, content, category, is_default) VALUES (?, ?, ?, ?, 1)",
            (user_id, name, content, category)
        )
    
    conn.commit()
    cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
    row = cursor.fetchone()
    conn.close()
    
    return UserResponse(
        id=row["id"],
        email=row["email"],
        username=row["username"],
        created_at=datetime.fromisoformat(row["created_at"]),
    )


@router.post("/login", response_model=Token)
async def login(user: UserLogin):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    password_hash = hash_password(user.password)
    cursor.execute(
        "SELECT id, email, username FROM users WHERE email = ? AND password_hash = ?",
        (user.email, password_hash)
    )
    row = cursor.fetchone()
    conn.close()
    
    if not row:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    
    token = create_access_token(row["id"])
    return Token(access_token=token, token_type="bearer")


@router.get("/me", response_model=UserResponse)
async def get_current_user(user_id: int = Depends(verify_token)):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
    row = cursor.fetchone()
    conn.close()
    
    if not row:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )
    
    return UserResponse(
        id=row["id"],
        email=row["email"],
        username=row["username"],
        created_at=datetime.fromisoformat(row["created_at"]),
    )


@router.post("/logout")
async def logout(user_id: int = Depends(verify_token)):
    return {"message": "Logged out successfully"}
