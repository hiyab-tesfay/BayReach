import hmac
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from fastapi.responses import JSONResponse
from sqlalchemy import desc, func, select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from ..config import get_settings
from ..database import get_db
from ..models import (
    AdminConfig,
    Bookmark,
    Notification,
    Program,
    Review,
    Submission,
    columns_as_dict,
)
from ..schemas import ChangePassword, ProgramOut, ProgramWrite, RejectSubmission, database_values
from ..serializers import camelize_row, program_out

router = APIRouter(prefix="/admin")


def get_admin_password(db: Session) -> str | None:
    try:
        stored = db.scalar(select(AdminConfig.value).where(AdminConfig.key == "admin_password"))
        return stored or get_settings().admin_password
    except SQLAlchemyError:
        db.rollback()
        return get_settings().admin_password


def require_admin(request: Request, db: Session = Depends(get_db)) -> str:
    password = get_admin_password(db)
    if not password:
        raise HTTPException(status_code=503, detail="Admin access not configured")
    provided = request.headers.get("x-admin-password") or request.query_params.get("adminPassword")
    if not provided or not hmac.compare_digest(provided, password):
        raise HTTPException(status_code=401, detail="Unauthorized")
    return password


AdminAccess = Depends(require_admin)


def encoded_row(model: object) -> dict[str, object]:
    row = camelize_row(columns_as_dict(model))  # type: ignore[arg-type]
    for key, value in row.items():
        if isinstance(value, datetime):
            row[key] = value.isoformat()
    return row


@router.get("/stats", dependencies=[AdminAccess])
def admin_stats(db: Session = Depends(get_db)) -> dict[str, object]:
    top_cities = db.execute(
        select(Program.city, func.count(Program.id).label("count"))
        .group_by(Program.city)
        .order_by(func.count(Program.id).desc())
        .limit(5)
    ).all()
    by_category = db.execute(
        select(Program.category, func.count(Program.id).label("count"))
        .group_by(Program.category)
        .order_by(func.count(Program.id).desc())
    ).all()
    by_type = db.execute(
        select(Program.type, func.count(Program.id).label("count"))
        .group_by(Program.type)
        .order_by(func.count(Program.id).desc())
    ).all()
    return {
        "totalPrograms": db.scalar(select(func.count()).select_from(Program)) or 0,
        "totalReviews": db.scalar(select(func.count()).select_from(Review)) or 0,
        "totalSubscribers": db.scalar(select(func.count()).select_from(Notification)) or 0,
        "uniqueUsers": db.scalar(select(func.count(func.distinct(Bookmark.session_id)))) or 0,
        "freePrograms": db.scalar(
            select(func.count()).select_from(Program).where(Program.is_free.is_(True))
        )
        or 0,
        "topCities": [{"city": city, "count": int(count)} for city, count in top_cities],
        "byCategory": [
            {"category": category, "count": int(count)} for category, count in by_category
        ],
        "byType": [{"type": item_type, "count": int(count)} for item_type, count in by_type],
    }


@router.get("/subscribers", dependencies=[AdminAccess])
def admin_subscribers(db: Session = Depends(get_db)) -> list[dict[str, object]]:
    rows = db.execute(
        select(
            Notification.id,
            Notification.email,
            Notification.session_id,
            Notification.program_id,
            Notification.created_at,
            Program.title.label("program_title"),
        )
        .outerjoin(Program, Notification.program_id == Program.id)
        .order_by(desc(Notification.created_at))
    ).mappings()
    return [encoded_mapping(dict(row)) for row in rows]


@router.delete("/subscribers/{subscriber_id}", status_code=204, dependencies=[AdminAccess])
def delete_subscriber(subscriber_id: int, db: Session = Depends(get_db)) -> Response:
    subscriber = db.get(Notification, subscriber_id)
    if subscriber is not None:
        db.delete(subscriber)
        db.commit()
    return Response(status_code=204)


@router.get("/reviews", dependencies=[AdminAccess])
def admin_reviews(db: Session = Depends(get_db)) -> list[dict[str, object]]:
    rows = db.execute(
        select(
            Review.id,
            Review.rating,
            Review.comment,
            Review.reviewer_name,
            Review.grade_level,
            Review.created_at,
            Review.program_id,
            Program.title.label("program_title"),
            Program.city.label("program_city"),
        )
        .outerjoin(Program, Review.program_id == Program.id)
        .order_by(desc(Review.created_at))
    ).mappings()
    return [encoded_mapping(dict(row)) for row in rows]


def encoded_mapping(row: dict[str, object]) -> dict[str, object]:
    encoded = camelize_row(row)
    for key, value in encoded.items():
        if isinstance(value, datetime):
            encoded[key] = value.isoformat()
    return encoded


@router.delete("/reviews/{review_id}", status_code=204, dependencies=[AdminAccess])
def delete_review(review_id: int, db: Session = Depends(get_db)) -> Response:
    review = db.get(Review, review_id)
    if review is not None:
        db.delete(review)
        db.commit()
    return Response(status_code=204)


@router.get("/programs", response_model=list[ProgramOut], dependencies=[AdminAccess])
def admin_programs(db: Session = Depends(get_db)) -> list[ProgramOut]:
    programs = db.scalars(select(Program).order_by(desc(Program.created_at))).all()
    return [program_out(program) for program in programs]


@router.post(
    "/programs",
    response_model=ProgramOut,
    status_code=status.HTTP_201_CREATED,
    dependencies=[AdminAccess],
)
def create_program(body: ProgramWrite, db: Session = Depends(get_db)) -> ProgramOut:
    program = Program(**database_values(body))
    db.add(program)
    db.commit()
    db.refresh(program)
    return program_out(program)


@router.put("/programs/{program_id}", response_model=ProgramOut, dependencies=[AdminAccess])
def update_program(
    program_id: int,
    body: ProgramWrite,
    db: Session = Depends(get_db),
) -> ProgramOut | JSONResponse:
    program = db.get(Program, program_id)
    if program is None:
        return JSONResponse(status_code=404, content={"error": "Program not found"})
    for key, value in database_values(body).items():
        setattr(program, key, value)
    db.commit()
    db.refresh(program)
    return program_out(program)


@router.delete("/programs/{program_id}", status_code=204, dependencies=[AdminAccess])
def delete_program(program_id: int, db: Session = Depends(get_db)) -> Response:
    program = db.get(Program, program_id)
    if program is not None:
        db.delete(program)
        db.commit()
    return Response(status_code=204)


@router.put("/change-password", dependencies=[AdminAccess], response_model=None)
def change_password(
    body: ChangePassword,
    db: Session = Depends(get_db),
) -> dict[str, bool] | JSONResponse:
    if not body.new_password or len(body.new_password) < 8:
        return JSONResponse(
            status_code=400,
            content={"error": "New password must be at least 8 characters."},
        )
    actual = get_admin_password(db)
    if not actual or body.current_password != actual:
        return JSONResponse(
            status_code=401,
            content={"error": "Current password is incorrect."},
        )
    config = db.scalar(select(AdminConfig).where(AdminConfig.key == "admin_password"))
    if config is None:
        config = AdminConfig(key="admin_password", value=body.new_password)
        db.add(config)
    else:
        config.value = body.new_password
        config.updated_at = datetime.now()
    db.commit()
    return {"ok": True}


@router.get("/submissions", dependencies=[AdminAccess])
def admin_submissions(db: Session = Depends(get_db)) -> list[dict[str, object]]:
    submissions = db.scalars(select(Submission).order_by(desc(Submission.created_at))).all()
    return [encoded_row(submission) for submission in submissions]


@router.put(
    "/submissions/{submission_id}/approve",
    dependencies=[AdminAccess],
    response_model=None,
)
def approve_submission(
    submission_id: int,
    db: Session = Depends(get_db),
) -> dict[str, object] | JSONResponse:
    submission = db.get(Submission, submission_id)
    if submission is None:
        return JSONResponse(status_code=404, content={"error": "Submission not found"})
    program = Program(
        title=submission.title,
        organization=submission.org_name,
        category=submission.category,
        type=submission.type,
        city=submission.city,
        is_free=submission.is_free,
        cost=submission.cost,
        grade_min=submission.grade_min,
        grade_max=submission.grade_max,
        description=submission.description,
        application_url=submission.application_url,
        deadline=submission.deadline,
        start_date=submission.start_date,
        end_date=submission.end_date,
        career_pathway=submission.career_pathway,
        tags=[],
        is_featured=False,
    )
    db.add(program)
    submission.status = "approved"
    db.commit()
    db.refresh(program)
    return {"ok": True, "program": program_out(program)}


@router.put("/submissions/{submission_id}/reject", dependencies=[AdminAccess])
def reject_submission(
    submission_id: int,
    body: RejectSubmission,
    db: Session = Depends(get_db),
) -> dict[str, bool]:
    submission = db.get(Submission, submission_id)
    if submission is not None:
        submission.status = "rejected"
        submission.admin_notes = body.notes
        db.commit()
    return {"ok": True}


@router.delete("/submissions/{submission_id}", status_code=204, dependencies=[AdminAccess])
def delete_submission(submission_id: int, db: Session = Depends(get_db)) -> Response:
    submission = db.get(Submission, submission_id)
    if submission is not None:
        db.delete(submission)
        db.commit()
    return Response(status_code=204)
