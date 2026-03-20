"""
Social account management API endpoints
"""
from datetime import datetime
from typing import List
from fastapi import APIRouter, HTTPException, Depends, status
from database import get_db_connection
from routers.auth import verify_token

router = APIRouter(prefix="/api/accounts", tags=["Accounts"])

@router.get("")
async def get_accounts(user_id: int = Depends(verify_token)):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM social_accounts WHERE user_id = ?", (user_id,))
    rows = cursor.fetchall()
    conn.close()
    accounts = []
    for row in rows:
        accounts.append({
            "id": row["id"], "platform": row["platform"], "username": row["username"],
            "connected": bool(row["connected"]), "created_at": row["created_at"]
        })
    return accounts

@router.post("/connect")
async def connect_account(platform: str, username: str, user_id: int = Depends(verify_token)):
    if platform not in ["instagram", "tiktok"]:
        raise HTTPException(status_code=400, detail="Invalid platform")
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM social_accounts WHERE user_id = ? AND platform = ?", (user_id, platform))
    existing = cursor.fetchone()
    if existing:
        cursor.execute(
            "UPDATE social_accounts SET username = ?, connected = 1 WHERE id = ?",
            (username, existing["id"])
        )
    else:
        cursor.execute(
            "INSERT INTO social_accounts (user_id, platform, username, connected) VALUES (?, ?, ?, 1)",
            (user_id, platform, username)
        )
    conn.commit()
    conn.close()
    return {"platform": platform, "username": username, "connected": True}

@router.post("/disconnect")
async def disconnect_account(platform: str, user_id: int = Depends(verify_token)):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "UPDATE social_accounts SET connected = 0 WHERE user_id = ? AND platform = ?",
        (user_id, platform)
    )
    conn.commit()
    conn.close()
    return {"platform": platform, "connected": False}
