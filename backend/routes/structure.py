from fastapi import APIRouter, HTTPException
from groq import Groq
from dotenv import load_dotenv
from pydantic import BaseModel
from typing import Optional
import os
import json

load_dotenv()
router = APIRouter()
client = Groq(api_key=os.getenv("GROQ_API_KEY"))

class StructureRequest(BaseModel):
    transcript: str
    existing_ideas: Optional[list] = []

TYPE_PROMPTS = {
    "writing": """
You are a literary development assistant. Structure this writing idea deeply.
Return JSON with:
- idea_type: "writing"
- summary: 2-3 sentence overview
- viability_score: 0.0-1.0
- premise: the core emotional/thematic premise in 1 sentence
- protagonist: name (if mentioned), background, core conflict, arc
- themes: list of 3-5 central themes
- plot_outline: {act_one, act_two, act_three} each with 2-3 sentences
- comparable_titles: list of 3 books with similar themes/tone
- target_audience: who this book is for
- research_needed: list of specific things to research
- plan: list of 5 concrete next steps
- tasks: list of 4 tasks [{title, priority, est_minutes}]
- calendar_events: list of 2 events [{title, duration_min, ideal_time}]
- variations: list of 3 [{title, description}] — different angles/genres
- resources: list of 5 helpful tools/communities/books
""",
    "product": """
You are a product strategy assistant. Structure this product idea deeply.
Return JSON with:
- idea_type: "product"
- summary: 2-3 sentence overview
- viability_score: 0.0-1.0
- problem_statement: the exact pain point being solved
- target_user: specific description of who this is for
- mvp_features: list of 4-5 core features for v1
- monetization: list of 3 revenue model options
- competitors: list of 3 existing solutions and how this differs
- go_to_market: first 3 steps to get initial users
- plan: list of 5 concrete next steps
- tasks: list of 4 tasks [{title, priority, est_minutes}]
- calendar_events: list of 2 events [{title, duration_min, ideal_time}]
- variations: list of 3 [{title, description}] — different positioning angles
- resources: list of 5 helpful tools/communities/references
- research_angles: list of 4 things to validate
""",
    "creative": """
You are a creative director. Structure this creative idea deeply.
Return JSON with:
- idea_type: "creative"
- summary: 2-3 sentence overview
- viability_score: 0.0-1.0
- mood_and_tone: description of the feeling/aesthetic
- medium: what format/medium suits this best
- references: list of 4 existing works that share DNA with this idea
- execution_steps: list of 5 concrete production steps
- collaborators_needed: list of roles/skills that would help
- plan: list of 5 concrete next steps
- tasks: list of 4 tasks [{title, priority, est_minutes}]
- calendar_events: list of 2 events [{title, duration_min, ideal_time}]
- variations: list of 3 [{title, description}] — different creative directions
- resources: list of 5 helpful tools/platforms/communities
- research_angles: list of 3 things to explore
""",
    "research": """
You are a research advisor. Structure this research idea deeply.
Return JSON with:
- idea_type: "research"
- summary: 2-3 sentence overview
- viability_score: 0.0-1.0
- core_question: the precise research question
- hypothesis: a testable hypothesis
- methodology: suggested research approach
- existing_literature: list of 3 likely relevant papers/authors/fields
- gaps: what's missing in current knowledge that this addresses
- output_format: what the end result should be (paper, prototype, report)
- plan: list of 5 concrete next steps
- tasks: list of 4 tasks [{title, priority, est_minutes}]
- calendar_events: list of 2 events [{title, duration_min, ideal_time}]
- variations: list of 3 [{title, description}] — different research angles
- resources: list of 5 databases/tools/communities
- research_angles: list of 4 specific angles to investigate
""",
    "general": """
You are an idea development coach. Structure this idea deeply.
Return JSON with:
- idea_type: "general"
- summary: 2-3 sentence overview
- viability_score: 0.0-1.0
- core_insight: the single most important thing about this idea
- why_it_matters: who benefits and how
- obstacles: list of 3 likely challenges
- people_to_talk_to: list of 3 types of people who could validate this
- plan: list of 5 concrete next steps
- tasks: list of 4 tasks [{title, priority, est_minutes}]
- calendar_events: list of 2 events [{title, duration_min, ideal_time}]
- variations: list of 3 [{title, description}]
- resources: list of 5 helpful references
- research_angles: list of 3 things to explore
"""
}

def detect_type(transcript: str) -> str:
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{
            "role": "user",
            "content": f"""Classify this idea into exactly one category: writing, product, creative, research, general.
Transcript: "{transcript}"
Reply with ONLY the single word category, nothing else."""
        }],
    )
    raw = response.choices[0].message.content.strip().lower()
    for t in ["writing", "product", "creative", "research"]:
        if t in raw:
            return t
    return "general"

def find_related_idea(transcript: str, existing_ideas: list) -> Optional[dict]:
    if not existing_ideas:
        return None
    ideas_text = "\n".join([
        f"ID {i['id']}: {i['summary'][:150]}" for i in existing_ideas[:10]
    ])
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{
            "role": "user",
            "content": f"""New idea transcript: "{transcript}"

Existing ideas:
{ideas_text}

Is the new idea clearly related to any existing idea? 
If yes, reply with ONLY the ID number of the most related idea.
If no, reply with ONLY the word "none".
Nothing else."""
        }],
    )
    result = response.choices[0].message.content.strip().lower()
    if result == "none":
        return None
    try:
        related_id = int(result)
        return next((i for i in existing_ideas if i["id"] == related_id), None)
    except:
        return None

def generate_thread_summary(ideas_in_thread: list) -> str:
    transcripts = "\n\n".join([
        f"Memo {i+1}: {idea['transcript']}" for i, idea in enumerate(ideas_in_thread)
    ])
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{
            "role": "user",
            "content": f"""These voice memos are all about the same idea, recorded at different times.
Write a 3-4 sentence evolving summary that captures how this idea has developed across all memos.
Focus on new details, changes in direction, and the current state of the idea.

{transcripts}

Reply with ONLY the summary paragraph, nothing else."""
        }],
    )
    return response.choices[0].message.content.strip()

@router.post("/structure")
async def structure_idea(body: StructureRequest):
    try:
        # detect type
        idea_type = detect_type(body.transcript)
        prompt_template = TYPE_PROMPTS.get(idea_type, TYPE_PROMPTS["general"])

        # check for related existing idea
        related_idea = find_related_idea(body.transcript, body.existing_ideas)

        # structure the idea
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{
                "role": "user",
                "content": f"""{prompt_template}

Transcript: "{body.transcript}"

Return ONLY valid JSON, no extra text."""
            }],
            response_format={"type": "json_object"}
        )

        result = json.loads(response.choices[0].message.content)
        result["related_idea"] = related_idea

        return result

    except Exception as e:
        print(f"Structure error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/thread-summary")
async def update_thread_summary(body: dict):
    try:
        summary = generate_thread_summary(body["ideas"])
        return {"thread_summary": summary}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))