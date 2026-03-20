"""
Campaign management API endpoints
"""
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Depends, status

from database import get_db_connection
from schemas import CampaignCreate, CampaignUpdate, CampaignResponse
from routers.auth import verify_token

router = APIRouter(prefix="/api/campaigns", tags=["Campaigns"])


@router.get("", response_model=List[CampaignResponse])
async def get_campaigns(user_id: int = Depends(verify_token), status_filter: Optional[str] = None, platform: Optional[str] = None):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    query = "SELECT * FROM campaigns WHERE user_id = ?"
    params = [user_id]
    
    if status_filter:
        query += " AND status = ?"
        params.append(status_filter)
    if platform and platform != "both":
        query += " AND platform = ?"
        params.append(platform)
    
    query += " ORDER BY created_at DESC"
    cursor.execute(query, params)
    rows = cursor.fetchall()
    conn.close()
    
    campaigns = []
    for row in rows:
        campaigns.append(CampaignResponse(
            id=row["id"], user_id=row["user_id"], name=row["name"], description=row["description"],
            platform=row["platform"], campaign_type=row["campaign_type"], status=row["status"],
            message_template=row["message_template"], scheduled_at=datetime.fromisoformat(row["scheduled_at"]) if row["scheduled_at"] else None,
            daily_limit=row["daily_limit"], monthly_limit=row["monthly_limit"], messages_sent=row["messages_sent"],
            created_at=datetime.fromisoformat(row["created_at"]),
        ))
    return campaigns


@router.get("/{campaign_id}", response_model=CampaignResponse)
async def get_campaign(campaign_id: int, user_id: int = Depends(verify_token)):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM campaigns WHERE id = ? AND user_id = ?", (campaign_id, user_id))
    row = cursor.fetchone()
    conn.close()
    
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Campaign not found")
    
    return CampaignResponse(
        id=row["id"], user_id=row["user_id"], name=row["name"], description=row["description"],
        platform=row["platform"], campaign_type=row["campaign_type"], status=row["status"],
        message_template=row["message_template"], scheduled_at=datetime.fromisoformat(row["scheduled_at"]) if row["scheduled_at"] else None,
        daily_limit=row["daily_limit"], monthly_limit=row["monthly_limit"], messages_sent=row["messages_sent"],
        created_at=datetime.fromisoformat(row["created_at"]),
    )


@router.post("", response_model=CampaignResponse)
async def create_campaign(campaign: CampaignCreate, user_id: int = Depends(verify_token)):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute(
        """INSERT INTO campaigns (user_id, name, description, platform, campaign_type, message_template, scheduled_at, daily_limit, monthly_limit) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (user_id, campaign.name, campaign.description, campaign.platform, campaign.campaign_type,
         campaign.message_template, campaign.scheduled_at.isoformat() if campaign.scheduled_at else None,
         campaign.daily_limit, campaign.monthly_limit)
    )
    conn.commit()
    campaign_id = cursor.lastrowid
    
    cursor.execute("SELECT * FROM campaigns WHERE id = ?", (campaign_id,))
    row = cursor.fetchone()
    conn.close()
    
    return CampaignResponse(
        id=row["id"], user_id=row["user_id"], name=row["name"], description=row["description"],
        platform=row["platform"], campaign_type=row["campaign_type"], status=row["status"],
        message_template=row["message_template"], scheduled_at=datetime.fromisoformat(row["scheduled_at"]) if row["scheduled_at"] else None,
        daily_limit=row["daily_limit"], monthly_limit=row["monthly_limit"], messages_sent=row["messages_sent"],
        created_at=datetime.fromisoformat(row["created_at"]),
    )


@router.put("/{campaign_id}", response_model=CampaignResponse)
async def update_campaign(campaign_id: int, campaign_update: CampaignUpdate, user_id: int = Depends(verify_token)):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("SELECT * FROM campaigns WHERE id = ? AND user_id = ?", (campaign_id, user_id))
    if not cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Campaign not found")
    
    update_fields = []
    params = []
    for field, value in campaign_update.model_dump(exclude_unset=True).items():
        if value is not None:
            if field == "scheduled_at":
                update_fields.append("scheduled_at = ?")
                params.append(value.isoformat() if value else None)
            else:
                update_fields.append(f"{field} = ?")
                params.append(value)
    
    if update_fields:
        params.extend([campaign_id, user_id])
        cursor.execute(f"UPDATE campaigns SET {', '.join(update_fields)} WHERE id = ? AND user_id = ?", params)
        conn.commit()
    
    cursor.execute("SELECT * FROM campaigns WHERE id = ?", (campaign_id,))
    row = cursor.fetchone()
    conn.close()
    
    return CampaignResponse(
        id=row["id"], user_id=row["user_id"], name=row["name"], description=row["description"],
        platform=row["platform"], campaign_type=row["campaign_type"], status=row["status"],
        message_template=row["message_template"], scheduled_at=datetime.fromisoformat(row["scheduled_at"]) if row["scheduled_at"] else None,
        daily_limit=row["daily_limit"], monthly_limit=row["monthly_limit"], messages_sent=row["messages_sent"],
        created_at=datetime.fromisoformat(row["created_at"]),
    )


@router.delete("/{campaign_id}")
async def delete_campaign(campaign_id: int, user_id: int = Depends(verify_token)):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM campaigns WHERE id = ? AND user_id = ?", (campaign_id, user_id))
    conn.commit()
    conn.close()
    
    if cursor.rowcount == 0:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Campaign not found")
    return {"message": "Campaign deleted successfully"}


@router.post("/{campaign_id}/start")
async def start_campaign(campaign_id: int, user_id: int = Depends(verify_token)):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("UPDATE campaigns SET status = 'active' WHERE id = ? AND user_id = ?", (campaign_id, user_id))
    conn.commit()
    conn.close()
    return {"message": "Campaign started successfully", "status": "active"}


@router.post("/{campaign_id}/pause")
async def pause_campaign(campaign_id: int, user_id: int = Depends(verify_token)):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("UPDATE campaigns SET status = 'paused' WHERE id = ? AND user_id = ?", (campaign_id, user_id))
    conn.commit()
    conn.close()
    return {"message": "Campaign paused successfully", "status": "paused"}
