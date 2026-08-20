import logging
import re

from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse
from openai import OpenAI
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..config import get_settings
from ..database import get_db
from ..models import Program
from ..schemas import ChatRequest

logger = logging.getLogger(__name__)
router = APIRouter()

STOP_WORDS = {
    "a",
    "an",
    "and",
    "are",
    "for",
    "from",
    "help",
    "i",
    "in",
    "is",
    "me",
    "my",
    "of",
    "on",
    "program",
    "programs",
    "the",
    "to",
    "with",
    "want",
    "yo",
    "que",
    "de",
    "el",
    "la",
    "los",
    "las",
    "para",
    "en",
    "una",
    "un",
}


def retrieve_programs(message: str, programs: list[Program]) -> list[Program]:
    terms = [
        term
        for term in re.findall(r"[a-záéíóúñ]{3,}", message.lower())
        if term not in STOP_WORDS
    ]
    scored: list[tuple[float, Program]] = []
    for program in programs:
        searchable = " ".join(
            str(value)
            for value in [
                program.title,
                program.organization,
                program.category,
                program.type,
                program.city,
                program.description,
                program.career_pathway,
                *(program.tags or []),
            ]
            if value
        ).lower()
        score = sum(1 for term in terms if term in searchable)
        score += 0.15 if program.is_featured else 0
        if score > 0:
            scored.append((score, program))
    return [program for _, program in sorted(scored, key=lambda item: item[0], reverse=True)[:5]]


def context_for(programs: list[Program]) -> str:
    if not programs:
        return (
            "No specific program matched the retrieval query. Explain how to use Explore, Map, "
            "Quiz, Saved, and Major Matcher instead of inventing a listing."
        )
    return "\n".join(
        f"ID {program.id}: {program.title} | {program.organization} | {program.category} | "
        f"{program.type} | {program.city} | grades {program.grade_min}-{program.grade_max} | "
        f"{'Free' if program.is_free else program.cost or 'Cost not listed'} | "
        f"deadline: {program.deadline or 'not listed'} | {program.description}"
        for program in programs
    )


@router.post("/chat", response_model=None)
def chat(body: ChatRequest, db: Session = Depends(get_db)) -> dict[str, object] | JSONResponse:
    settings = get_settings()
    raw_key = settings.openai_api_key.strip() if settings.openai_api_key else ""
    api_key = re.sub(r"^(?:OPENAI|OPENAPI)_KEY\s*=\s*", "", raw_key, flags=re.IGNORECASE)
    if not api_key:
        return JSONResponse(
            status_code=503,
            content={
                "error": (
                    "Claudio is not configured yet. Add OPENAI_API_KEY to the API server "
                    "environment."
                )
            },
        )

    try:
        all_programs = list(db.scalars(select(Program)).all())
        programs = retrieve_programs(body.message, all_programs)
        response = OpenAI(api_key=api_key).responses.create(
            model=settings.openai_chat_model,
            store=False,
            max_output_tokens=350,
            instructions=(
                "You are Claudio, BayReach's friendly albino alligator guide for Bay Area high "
                "school students. Help them navigate this app and find opportunities. Be warm, "
                "clear, concise, and encouraging. Use only the retrieved program information below "
                "when naming or describing programs. If none were retrieved, offer practical "
                "app-navigation help and ask one short clarifying question. Never claim a "
                "deadline, "
                "eligibility, cost, or availability that is not in the context. Encourage students "
                "to verify details on an organization's application page. Do not provide medical, "
                "legal, or crisis advice.\n\nRETRIEVED BAYREACH PROGRAMS:\n"
                f"{context_for(programs)}"
            ),
            input=[
                *[
                    {"role": item.role, "content": item.content}
                    for item in body.history
                ],
                {"role": "user", "content": body.message},
            ],
        )
        return {
            "reply": response.output_text
            or "I couldn't put that into words just now — please try again.",
            "programs": [
                {
                    "id": program.id,
                    "title": program.title,
                    "organization": program.organization,
                    "city": program.city,
                    "category": program.category,
                    "isFree": program.is_free,
                    "deadline": program.deadline,
                }
                for program in programs
            ],
        }
    except Exception:
        logger.exception("Claudio chat request failed")
        return JSONResponse(
            status_code=502,
            content={"error": "Claudio is taking a quick swamp break. Please try again."},
        )
