"""
Message management API endpoints
"""
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Depends, status
from database import get_db_connection
from schemas import MessageCreate, MessageResponse, BulkMessageRequest, BulkMessageResponse
from routers.auth import verify_token

router = APIRouter(prefix="/api/messages", tags=["Messages"])

@router.get("")
async def get_messages(user_id: int = Depends(verify_token)):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT m.* FROM messages m JOIN contacts c ON m.contact_id = c.id WHERE c.user_id = ? ORDER BY m.created_at DESC LIMIT 100", (user_id,))
    rows = cursor.fetchall()
    conn.close()
    messages = []
    for row in rows:
        messages.append({
            "id": row["id"], "campaign_id": row["campaign_id"], "contact_id": row["contact_id"],
            "content": row["content"], "platform": row["platform"], "status": row["status"],
            "sent_at": row["sent_at"], "response_received": row["response_received"], "created_at": row["created_at"]
        })
    return messages

@router.post("")
async def send_message(message: MessageCreate, user_id: int = Depends(verify_token)):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM contacts WHERE id = ? AND user_id = ?", (message.contact_id, user_id))
    if not cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=404, detail="Contact not found")
    
    now = datetime.now().isoformat()
    cursor.execute(
        "INSERT INTO messages (campaign_id, contact_id, content, platform, status, sent_at) VALUES (?, ?, ?, ?, ?, ?)",
        (message.campaign_id, message.contact_id, message.content, message.platform, "sent", now)
    )
    if message.campaign_id:
        cursor.execute("UPDATE campaigns SET messages_sent = messages_sent + 1 WHERE id = ?", (message.campaign_id,))
    conn.commit()
    conn.close()
    return {"id": cursor.lastrowid, "status": "sent"}

@router.get("/generate")
async def generate_ai_message(template_type: str, tone: str = "professional", name: Optional[str] = None, product: Optional[str] = None, platform: str = "instagram", user_id: int = Depends(verify_token)):
    from services.ai_service import generate_message
    msg = generate_message(template_type, tone, name, product or "our product", None, None, platform)
    return {"message": msg}

@router.post("/bulk")
async def send_bulk_messages(request: BulkMessageRequest, user_id: int = Depends(verify_token)):
    conn = get_db_connection()
    cursor = conn.cursor()
    now = datetime.now().isoformat()
    for cid in request.contact_ids:
        cursor.execute(
            "INSERT INTO messages (campaign_id, contact_id, content, platform, status, sent_at) VALUES (?, ?, ?, ?, ?, ?)",
            (request.campaign_id, cid, request.message_template, "instagram", "sent", now)
        )
    if request.campaign_id:
        cursor.execute("UPDATE campaigns SET messages_sent = messages_sent + ? WHERE id = ?", (len(request.contact_ids), request.campaign_id))
    conn.commit()
    conn.close()
    return {"total": len(request.contact_ids), "sent": len(request.contact_ids), "status": "completed"}
