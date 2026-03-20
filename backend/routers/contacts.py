"""
Contact management API endpoints
"""
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Depends, status
import csv
import io

from database import get_db_connection
from schemas import ContactCreate, ContactUpdate, ContactResponse
from routers.auth import verify_token

router = APIRouter(prefix="/api/contacts", tags=["Contacts"])


@router.get("", response_model=List[ContactResponse])
async def get_contacts(user_id: int = Depends(verify_token), status_filter: Optional[str] = None, platform: Optional[str] = None, search: Optional[str] = None, tags: Optional[str] = None, limit: int = 100, offset: int = 0):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    query = "SELECT * FROM contacts WHERE user_id = ?"
    params = [user_id]
    
    if status_filter:
        query += " AND status = ?"
        params.append(status_filter)
    if platform and platform != "both":
        query += " AND platform = ?"
        params.append(platform)
    if search:
        query += " AND (name LIKE ? OR username LIKE ?)"
        search_term = f"%{search}%"
        params.extend([search_term, search_term])
    if tags:
        query += " AND tags LIKE ?"
        params.append(f"%{tags}%")
    
    query += " ORDER BY created_at DESC LIMIT ? OFFSET ?"
    params.extend([limit, offset])
    
    cursor.execute(query, params)
    rows = cursor.fetchall()
    conn.close()
    
    contacts = []
    for row in rows:
        contacts.append(ContactResponse(
            id=row["id"], user_id=row["user_id"], name=row["name"], username=row["username"], platform=row["platform"],
            email=row["email"], phone=row["phone"], tags=row["tags"], notes=row["notes"], status=row["status"],
            created_at=datetime.fromisoformat(row["created_at"]),
        ))
    return contacts


@router.get("/count")
async def get_contacts_count(user_id: int = Depends(verify_token)):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT COUNT(*) as count FROM contacts WHERE user_id = ?", (user_id,))
    row = cursor.fetchone()
    conn.close()
    return {"total": row["count"]}


@router.get("/{contact_id}", response_model=ContactResponse)
async def get_contact(contact_id: int, user_id: int = Depends(verify_token)):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM contacts WHERE id = ? AND user_id = ?", (contact_id, user_id))
    row = cursor.fetchone()
    conn.close()
    
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Contact not found")
    
    return ContactResponse(
        id=row["id"], user_id=row["user_id"], name=row["name"], username=row["username"], platform=row["platform"],
        email=row["email"], phone=row["phone"], tags=row["tags"], notes=row["notes"], status=row["status"],
        created_at=datetime.fromisoformat(row["created_at"]),
    )


@router.post("", response_model=ContactResponse)
async def create_contact(contact: ContactCreate, user_id: int = Depends(verify_token)):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("SELECT id FROM contacts WHERE user_id = ? AND username = ? AND platform = ?", (user_id, contact.username, contact.platform))
    if cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Contact already exists")
    
    cursor.execute(
        "INSERT INTO contacts (user_id, name, username, platform, email, phone, tags, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        (user_id, contact.name, contact.username, contact.platform, contact.email, contact.phone, contact.tags, contact.notes)
    )
    conn.commit()
    contact_id = cursor.lastrowid
    
    cursor.execute("SELECT * FROM contacts WHERE id = ?", (contact_id,))
    row = cursor.fetchone()
    conn.close()
    
    return ContactResponse(
        id=row["id"], user_id=row["user_id"], name=row["name"], username=row["username"], platform=row["platform"],
        email=row["email"], phone=row["phone"], tags=row["tags"], notes=row["notes"], status=row["status"],
        created_at=datetime.fromisoformat(row["created_at"]),
    )


@router.post("/import")
async def import_contacts(contacts: List[ContactCreate], user_id: int = Depends(verify_token)):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    imported = 0
    duplicates = 0
    
    for contact in contacts:
        cursor.execute("SELECT id FROM contacts WHERE user_id = ? AND username = ? AND platform = ?", (user_id, contact.username, contact.platform))
        if cursor.fetchone():
            duplicates += 1
            continue
        
        cursor.execute(
            "INSERT INTO contacts (user_id, name, username, platform, email, phone, tags, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            (user_id, contact.name, contact.username, contact.platform, contact.email, contact.phone, contact.tags, contact.notes)
        )
        imported += 1
    
    conn.commit()
    conn.close()
    
    return {"imported": imported, "duplicates": duplicates, "total": len(contacts)}


@router.put("/{contact_id}", response_model=ContactResponse)
async def update_contact(contact_id: int, contact_update: ContactUpdate, user_id: int = Depends(verify_token)):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("SELECT * FROM contacts WHERE id = ? AND user_id = ?", (contact_id, user_id))
    if not cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Contact not found")
    
    update_fields = []
    params = []
    for field, value in contact_update.model_dump(exclude_unset=True).items():
        update_fields.append(f"{field} = ?")
        params.append(value)
    
    if update_fields:
        params.extend([contact_id, user_id])
        cursor.execute(f"UPDATE contacts SET {', '.join(update_fields)} WHERE id = ? AND user_id = ?", params)
        conn.commit()
    
    cursor.execute("SELECT * FROM contacts WHERE id = ?", (contact_id,))
    row = cursor.fetchone()
    conn.close()
    
    return ContactResponse(
        id=row["id"], user_id=row["user_id"], name=row["name"], username=row["username"], platform=row["platform"],
        email=row["email"], phone=row["phone"], tags=row["tags"], notes=row["notes"], status=row["status"],
        created_at=datetime.fromisoformat(row["created_at"]),
    )


@router.delete("/{contact_id}")
async def delete_contact(contact_id: int, user_id: int = Depends(verify_token)):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM contacts WHERE id = ? AND user_id = ?", (contact_id, user_id))
    conn.commit()
    conn.close()
    return {"message": "Contact deleted successfully"}
