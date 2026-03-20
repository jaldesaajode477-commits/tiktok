"""
Analytics API endpoints
"""
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends
from database import get_db_connection
from routers.auth import verify_token

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])

@router.get("")
async def get_analytics(user_id: int = Depends(verify_token), period: str = "week"):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    if period == "day":
        cursor.execute("SELECT * FROM analytics WHERE user_id = ? ORDER BY date DESC LIMIT 1", (user_id,))
    elif period == "week":
        cursor.execute("SELECT * FROM analytics WHERE user_id = ? ORDER BY date DESC LIMIT 7", (user_id,))
    else:
        cursor.execute("SELECT * FROM analytics WHERE user_id = ? ORDER BY date DESC LIMIT 30", (user_id,))
    
    rows = cursor.fetchall()
    conn.close()
    
    analytics = []
    for row in rows:
        analytics.append({
            "date": row["date"], "messages_sent": row["messages_sent"],
            "messages_delivered": row["messages_delivered"], "messages_read": row["messages_read"],
            "responses_received": row["responses_received"], "conversions": row["conversions"]
        })
    return analytics

@router.get("/summary")
async def get_analytics_summary(user_id: int = Depends(verify_token)):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT SUM(messages_sent) as total_sent, SUM(messages_delivered) as total_delivered,
               SUM(messages_read) as total_read, SUM(responses_received) as total_responses
        FROM analytics WHERE user_id = ?
    """, (user_id,))
    row = cursor.fetchone()
    conn.close()
    return {
        "total_sent": row["total_sent"] or 0, "total_delivered": row["total_delivered"] or 0,
        "total_read": row["total_read"] or 0, "total_responses": row["total_responses"] or 0,
        "delivery_rate": round(row["total_delivered"] / max(row["total_sent"], 1) * 100, 1),
        "open_rate": round(row["total_read"] / max(row["total_delivered"], 1) * 100, 1),
        "response_rate": round(row["total_responses"] / max(row["total_read"], 1) * 100, 1)
    }
