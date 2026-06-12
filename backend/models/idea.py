from sqlalchemy import Column, Integer, String, Text, DateTime, Float, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.types import TypeDecorator
import json
from models.database import Base


class JSONText(TypeDecorator):
    impl = Text
    cache_ok = True

    def process_bind_param(self, value, dialect):
        if value is not None:
            return json.dumps(value)
        return value

    def process_result_value(self, value, dialect):
        if value is not None:
            return json.loads(value)
        return value


class Idea(Base):
    __tablename__ = "ideas"

    id                = Column(Integer, primary_key=True, index=True)
    transcript        = Column(Text, nullable=False)
    idea_type         = Column(String(50), nullable=False, default="general")
    viability_score   = Column(Float, nullable=True)
    created_at        = Column(DateTime(timezone=True), server_default=func.now())
    updated_at        = Column(DateTime(timezone=True), onupdate=func.now())
    parent_idea_id    = Column(Integer, ForeignKey("ideas.id"), nullable=True)
    thread_summary    = Column(Text, nullable=True)
    audio_url = Column(Text, nullable=True)
    memo_count        = Column(Integer, default=1)
    detailed_output   = Column(JSONText, nullable=True)
    structured_output = Column(JSONText, nullable=True)
    plan              = Column(JSONText, nullable=True)
    research_angles   = Column(JSONText, nullable=True)
    resources         = Column(JSONText, nullable=True)
    variations        = Column(JSONText, nullable=True)
    tasks             = Column(JSONText, nullable=True)
    calendar_events   = Column(JSONText, nullable=True)
    summary           = Column(Text, nullable=True)

    def to_dict(self):
        return {
            "id":               self.id,
            "transcript":       self.transcript,
            "audio_url": self.audio_url,
            "idea_type":        self.idea_type,
            "viability_score":  self.viability_score,
            "created_at":       self.created_at.isoformat() if self.created_at else None,
            "updated_at":       self.updated_at.isoformat() if self.updated_at else None,
            "parent_idea_id":   self.parent_idea_id,
            "thread_summary":   self.thread_summary,
            "memo_count":       self.memo_count,
            "detailed_output":  self.detailed_output,
            "structured_output": self.structured_output,
            "plan":             self.plan,
            "research_angles":  self.research_angles,
            "resources":        self.resources,
            "variations":       self.variations,
            "tasks":            self.tasks,
            "calendar_events":  self.calendar_events,
            "summary":          self.summary,
        }