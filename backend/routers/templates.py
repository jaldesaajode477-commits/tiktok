"""
Template management API endpoints
"""
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Depends, status
from database import get_db_connection
from schemas import TemplateCreate, TemplateUpdate, TemplateResponse
from routers.auth import verify_token

router = APIRouter(prefix="/api/templates", tags=["Templates"])

@router.get("")
async def get_templates(user_id: int = Depends(verify_token), category: Optional[str] = None):
    conn = get_db_connection()
    cursor = conn.cursor()
    query = "SELECT * FROM templates WHERE user_id = ?"
    params = [user_id]
    if category:
        query += " AND category = ?"
        params.append(category)
    query += " ORDER BY is_default DESC, created_at DESC"
    cursor.execute(query, params)
    rows = cursor.fetchall()
    conn.close()
    templates = []
    for row in rows:
        templates.append(TemplateResponse(
            id=row["id"], user_id=row["user_id"], name=row["name"], content=row["content"],
            category=row["category"], is_default=bool(row["is_default"]), created_at=datetime.fromisoformat(row["created_at"])
        ))
    return templates

@router.get("/{template_id}")
async def get_template(template_id: int, user_id: int = Depends(verify_token)):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM templates WHERE id = ? AND user_id = ?", (template_id, user_id))
    row = cursor.fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="Template not found")
    return TemplateResponse(
        id=row["id"], user_id=row["user_id"], name=row["name"], content=row["content"],
        category=row["category"], is_default=bool(row["is_default"]), created_at=datetime.fromisoformat(row["created_at"])
    )

@router.post("")
async def create_template(template: TemplateCreate, user_id: int = Depends(verify_token)):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO templates (user_id, name, content, category, is_default) VALUES (?, ?, ?, ?, ?)",
        (user_id, template.name, template.content, template.category, 0)
    )
    conn.commit()
    template_id = cursor.lastrowid
    cursor.execute("SELECT * FROM templates WHERE id = ?", (template_id,))
    row = cursor.fetchone()
    conn.close()
    return TemplateResponse(
        id=row["id"], user_id=row["user_id"], name=row["name"], content=row["content"],
        category=row["category"], is_default=bool(row["is_default"]), created_at=datetime.fromisoformat(row["created_at"])
    )

@router.put("/{template_id}")
async def update_template(template_id: int, template: TemplateUpdate, user_id: int = Depends(verify_token)):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM templates WHERE id = ? AND user_id = ?", (template_id, user_id))
    if not cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=404, detail="Template not found")
    update_fields = []
    params = []
    for field, value in template.model_dump(exclude_unset=True).items():
        update_fields.append(f"{field} = ?")
        params.append(value)
    if update_fields:
        params.append(template_id)
        cursor.execute(f"UPDATE templates SET {', '.join(update_fields)} WHERE id = ?", params)
        conn.commit()
    cursor.execute("SELECT * FROM templates WHERE id = ?", (template_id,))
    row = cursor.fetchone()
    conn.close()
    return TemplateResponse(
        id=row["id"], user_id=row["user_id"], name=row["name"], content=row["content"],
        category=row["category"], is_default=bool(row["is_default"]), created_at=datetime.fromisoformat(row["created_at"])
    )

@router.delete("/{template_id}")
async def delete_template(template_id: int, user_id: int = Depends(verify_token)):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT is_default FROM templates WHERE id = ? AND user_id = ?", (template_id, user_id))
    row = cursor.fetchone()
    if row and row["is_default"]:
        conn.close()
        raise HTTPException(status_code=400, detail="Cannot delete default template")
    cursor.execute("DELETE FROM templates WHERE id = ? AND user_id = ?", (template_id, user_id))
    conn.commit()
    conn.close()
    return {"message": "Template deleted successfully"}
