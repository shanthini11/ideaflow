from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response
from sqlalchemy.orm import Session
from models.database import get_db
from models.idea import Idea
from pydantic import BaseModel
from typing import Optional, Any
from datetime import datetime, timedelta
import uuid
import json
import os

router = APIRouter()


class IdeaCreate(BaseModel):
    transcript: str
    idea_type: str = "general"
    viability_score: Optional[float] = None
    structured_output: Optional[Any] = None
    detailed_output: Optional[Any] = None
    plan: Optional[list] = None
    research_angles: Optional[list] = None
    resources: Optional[list] = None
    variations: Optional[list] = None
    audio_url: Optional[str] = None
    tasks: Optional[list] = None
    calendar_events: Optional[list] = None
    summary: Optional[str] = None
    parent_idea_id: Optional[int] = None
    thread_summary: Optional[str] = None


@router.get("/ideas")
def list_ideas(db: Session = Depends(get_db)):
    ideas = db.query(Idea).filter(
        Idea.parent_idea_id == None
    ).order_by(Idea.created_at.desc()).all()

    result = []
    for idea in ideas:
        d = idea.to_dict()
        children = db.query(Idea).filter(
            Idea.parent_idea_id == idea.id
        ).order_by(Idea.created_at.asc()).all()
        d["memos"] = [c.to_dict() for c in children]
        d["memo_count"] = len(children) + 1
        result.append(d)
    return result


@router.get("/ideas/{idea_id}/export.ics")
def export_ics(idea_id: int, db: Session = Depends(get_db)):
    idea = db.query(Idea).filter(Idea.id == idea_id).first()
    if not idea:
        raise HTTPException(status_code=404, detail="Idea not found")

    events = idea.calendar_events or []
    now = datetime.utcnow()

    cal_lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Ideaflow//EN",
        "CALSCALE:GREGORIAN",
    ]

    for ev in events:
        duration = int(ev.get("duration_min", 60))
        start = now + timedelta(days=1)
        if ev.get("ideal_time") == "morning":
            start = start.replace(hour=9, minute=0, second=0, microsecond=0)
        elif ev.get("ideal_time") == "afternoon":
            start = start.replace(hour=14, minute=0, second=0, microsecond=0)
        else:
            start = start.replace(hour=10, minute=0, second=0, microsecond=0)

        end = start + timedelta(minutes=duration)

        cal_lines += [
            "BEGIN:VEVENT",
            f"UID:{str(uuid.uuid4())}",
            f"DTSTAMP:{now.strftime('%Y%m%dT%H%M%SZ')}",
            f"DTSTART:{start.strftime('%Y%m%dT%H%M%SZ')}",
            f"DTEND:{end.strftime('%Y%m%dT%H%M%SZ')}",
            f"SUMMARY:{ev.get('title', 'Ideaflow session')}",
            f"DESCRIPTION:{idea.summary or ''}",
            "END:VEVENT",
        ]

    cal_lines.append("END:VCALENDAR")
    ics_content = "\r\n".join(cal_lines)

    return Response(
        content=ics_content,
        media_type="text/calendar",
        headers={"Content-Disposition": f"attachment; filename=idea-{idea_id}.ics"}
    )


@router.get("/ideas/{idea_id}")
def get_idea(idea_id: int, db: Session = Depends(get_db)):
    idea = db.query(Idea).filter(Idea.id == idea_id).first()
    if not idea:
        raise HTTPException(status_code=404, detail="Idea not found")
    d = idea.to_dict()
    children = db.query(Idea).filter(
        Idea.parent_idea_id == idea.id
    ).order_by(Idea.created_at.asc()).all()
    d["memos"] = [c.to_dict() for c in children]
    return d


@router.post("/ideas", status_code=201)
def create_idea(body: IdeaCreate, db: Session = Depends(get_db)):
    idea = Idea(**body.model_dump())
    db.add(idea)
    db.commit()
    db.refresh(idea)
    return idea.to_dict()


@router.patch("/ideas/{idea_id}/thread-summary")
def update_thread_summary(idea_id: int, body: dict, db: Session = Depends(get_db)):
    idea = db.query(Idea).filter(Idea.id == idea_id).first()
    if not idea:
        raise HTTPException(status_code=404, detail="Idea not found")
    idea.thread_summary = body.get("thread_summary")
    db.commit()
    return idea.to_dict()


@router.delete("/ideas/{idea_id}", status_code=204)
def delete_idea(idea_id: int, db: Session = Depends(get_db)):
    idea = db.query(Idea).filter(Idea.id == idea_id).first()
    if not idea:
        raise HTTPException(status_code=404, detail="Idea not found")
    db.delete(idea)
    db.commit()

class ChatRequest(BaseModel):
    message: str
    idea_context: Optional[Any] = None

@router.post("/ideas/{idea_id}/chat")
def chat_about_idea(idea_id: int, body: ChatRequest, db: Session = Depends(get_db)):
    from groq import Groq
    from dotenv import load_dotenv
    load_dotenv()
    
    client = Groq(api_key=os.getenv("GROQ_API_KEY"))
    
    idea = db.query(Idea).filter(Idea.id == idea_id).first()
    if not idea:
        raise HTTPException(status_code=404, detail="Idea not found")

    context = f"""
You are an expert creative and strategic advisor helping develop this idea:

Type: {idea.idea_type}
Summary: {idea.summary}
Original transcript: {idea.transcript}
Plan: {json.dumps(idea.plan or [])}
Structured details: {json.dumps(idea.structured_output or {})}

Answer the user's question about this idea specifically. Be concrete, insightful, and actionable.
Keep responses focused and under 200 words unless a longer answer is genuinely needed.
"""
    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": context},
                {"role": "user", "content": body.message}
            ]
        )
        return {"response": response.choices[0].message.content}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))