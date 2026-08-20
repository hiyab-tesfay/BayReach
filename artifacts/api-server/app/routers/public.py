from datetime import date, timedelta

from fastapi import APIRouter, Depends, Query, Response, status
from fastapi.responses import JSONResponse
from sqlalchemy import and_, asc, func, or_, select
from sqlalchemy.orm import Session, joinedload

from ..database import get_db
from ..models import Bookmark, Category, Notification, Program, Review, Submission, columns_as_dict
from ..schemas import (
    BookmarkCreate,
    BookmarkOut,
    CategoryOut,
    NotificationSubscribe,
    ProgramOut,
    ReviewCreate,
    ReviewOut,
    SubmissionCreate,
    database_values,
)
from ..serializers import camelize_row, program_out

router = APIRouter()


def error_response(status_code: int, message: str) -> JSONResponse:
    return JSONResponse(status_code=status_code, content={"error": message})


def with_ratings(db: Session, programs: list[Program]) -> list[ProgramOut]:
    if not programs:
        return []

    rows = db.execute(
        select(
            Review.program_id,
            func.avg(Review.rating).label("average_rating"),
            func.count(Review.id).label("review_count"),
        )
        .where(Review.program_id.in_([program.id for program in programs]))
        .group_by(Review.program_id)
    ).all()
    ratings = {
        row.program_id: (round(float(row.average_rating), 1), int(row.review_count))
        for row in rows
    }
    return [program_out(program, *ratings.get(program.id, (None, 0))) for program in programs]


@router.get("/healthz")
def health_check() -> dict[str, str]:
    return {"status": "ok"}


@router.get("/programs/featured", response_model=list[ProgramOut])
def featured_programs(db: Session = Depends(get_db)) -> list[ProgramOut]:
    programs = db.scalars(select(Program).where(Program.is_featured.is_(True)).limit(6)).all()
    return with_ratings(db, list(programs))


@router.get("/programs/deadline-soon", response_model=list[ProgramOut])
def deadline_soon_programs(db: Session = Depends(get_db)) -> list[ProgramOut]:
    today = date.today().isoformat()
    in_30_days = (date.today() + timedelta(days=30)).isoformat()
    programs = db.scalars(
        select(Program)
        .where(
            Program.deadline.is_not(None),
            Program.deadline >= today,
            Program.deadline <= in_30_days,
        )
        .order_by(asc(Program.deadline))
        .limit(10)
    ).all()
    return with_ratings(db, list(programs))


@router.get("/programs", response_model=list[ProgramOut])
def list_programs(
    city: str | None = None,
    category: str | None = None,
    grade_level: str | None = Query(default=None, alias="gradeLevel"),
    is_free: bool | None = Query(default=None, alias="isFree"),
    search: str | None = None,
    career_pathway: str | None = Query(default=None, alias="careerPathway"),
    program_type: str | None = Query(default=None, alias="type"),
    db: Session = Depends(get_db),
) -> list[ProgramOut]:
    conditions = []
    if city:
        conditions.append(Program.city == city)
    if category:
        conditions.append(Program.category == category)
    if program_type:
        conditions.append(Program.type == program_type)
    if career_pathway:
        conditions.append(Program.career_pathway == career_pathway)
    if is_free is not None:
        conditions.append(Program.is_free.is_(is_free))
    if grade_level:
        try:
            grade = int(grade_level)
        except ValueError:
            grade = None
        if grade is not None:
            conditions.extend([Program.grade_min <= grade, Program.grade_max >= grade])
    if search:
        search_term = f"%{search}%"
        conditions.append(
            or_(
                Program.title.ilike(search_term),
                Program.organization.ilike(search_term),
                Program.description.ilike(search_term),
                Program.city.ilike(search_term),
            )
        )

    query = select(Program)
    if conditions:
        query = query.where(and_(*conditions))
    query = query.order_by(asc(Program.is_featured), asc(Program.created_at))
    return with_ratings(db, list(db.scalars(query).all()))


@router.get("/programs/{program_id}", response_model=ProgramOut)
def get_program(program_id: int, db: Session = Depends(get_db)) -> ProgramOut | JSONResponse:
    program = db.get(Program, program_id)
    if program is None:
        return error_response(404, "Program not found")
    return with_ratings(db, [program])[0]


@router.get("/categories", response_model=list[CategoryOut])
def list_categories(db: Session = Depends(get_db)) -> list[CategoryOut]:
    rows = db.execute(
        select(Category, func.count(Program.id).label("count"))
        .outerjoin(Program, Program.category == Category.slug)
        .group_by(Category.id)
        .order_by(asc(Category.id))
    ).all()
    return [
        CategoryOut.model_validate(category).model_copy(update={"count": int(count)})
        for category, count in rows
    ]


@router.get("/bookmarks", response_model=list[BookmarkOut])
def list_bookmarks(
    session_id: str | None = Query(default=None, alias="sessionId"),
    db: Session = Depends(get_db),
) -> list[BookmarkOut] | JSONResponse:
    if not session_id:
        return error_response(400, "sessionId is required")
    bookmarks = db.scalars(
        select(Bookmark)
        .options(joinedload(Bookmark.program))
        .where(Bookmark.session_id == session_id)
    ).all()
    return [
        BookmarkOut.model_validate(bookmark).model_copy(
            update={"program": program_out(bookmark.program) if bookmark.program else None}
        )
        for bookmark in bookmarks
    ]


@router.post("/bookmarks", response_model=BookmarkOut, status_code=status.HTTP_201_CREATED)
def create_bookmark(
    body: BookmarkCreate,
    db: Session = Depends(get_db),
) -> BookmarkOut | JSONResponse:
    existing = db.scalar(
        select(Bookmark).where(
            Bookmark.program_id == body.program_id,
            Bookmark.session_id == body.session_id,
        )
    )
    if existing is not None:
        return BookmarkOut.model_validate(existing)

    if db.get(Program, body.program_id) is None:
        return error_response(404, "Program not found")
    bookmark = Bookmark(**database_values(body))
    db.add(bookmark)
    db.commit()
    db.refresh(bookmark)
    return BookmarkOut.model_validate(bookmark)


@router.delete("/bookmarks/{bookmark_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_bookmark(bookmark_id: int, db: Session = Depends(get_db)) -> Response:
    bookmark = db.get(Bookmark, bookmark_id)
    if bookmark is not None:
        db.delete(bookmark)
        db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/reviews", response_model=list[ReviewOut])
def list_reviews(
    program_id: int | None = Query(default=None, alias="programId"),
    db: Session = Depends(get_db),
) -> list[ReviewOut] | JSONResponse:
    if program_id is None:
        return error_response(400, "programId is required")
    reviews = db.scalars(
        select(Review).where(Review.program_id == program_id).order_by(asc(Review.created_at))
    ).all()
    return [ReviewOut.model_validate(review) for review in reviews]


@router.post("/reviews", response_model=ReviewOut, status_code=status.HTTP_201_CREATED)
def create_review(body: ReviewCreate, db: Session = Depends(get_db)) -> ReviewOut | JSONResponse:
    if body.rating < 1 or body.rating > 5:
        return error_response(400, "Rating must be between 1 and 5")
    if db.get(Program, body.program_id) is None:
        return error_response(404, "Program not found")
    review = Review(**database_values(body))
    db.add(review)
    db.commit()
    db.refresh(review)
    return ReviewOut.model_validate(review)


@router.get("/recommendations", response_model=list[ProgramOut])
def recommendations(
    interests: str | None = None,
    grade_level: str | None = Query(default=None, alias="gradeLevel"),
    city: str | None = None,
    db: Session = Depends(get_db),
) -> list[ProgramOut]:
    programs = list(db.scalars(select(Program).limit(100)).all())
    interest_categories = [item.strip() for item in interests.split(",")] if interests else []
    if interest_categories:
        programs = [
            program
            for program in programs
            if program.category in interest_categories
            or any(interest in (program.tags or []) for interest in interest_categories)
        ]
    if city:
        city_matches = [program for program in programs if program.city == city]
        if city_matches:
            programs = city_matches
    if grade_level:
        try:
            grade = int(grade_level)
        except ValueError:
            grade = None
        if grade is not None:
            programs = [
                program
                for program in programs
                if program.grade_min <= grade <= program.grade_max
            ]
    return [program_out(program) for program in programs[:12]]


@router.get("/stats/overview")
def stats_overview(db: Session = Depends(get_db)) -> dict[str, int]:
    today = date.today().isoformat()
    in_30_days = (date.today() + timedelta(days=30)).isoformat()
    return {
        "totalPrograms": db.scalar(select(func.count()).select_from(Program)) or 0,
        "freePrograms": db.scalar(
            select(func.count()).select_from(Program).where(Program.is_free.is_(True))
        )
        or 0,
        "totalCities": db.scalar(select(func.count(func.distinct(Program.city)))) or 0,
        "totalScholarships": db.scalar(
            select(func.count()).select_from(Program).where(Program.type == "scholarship")
        )
        or 0,
        "deadlineSoon": db.scalar(
            select(func.count())
            .select_from(Program)
            .where(
                Program.deadline.is_not(None),
                Program.deadline >= today,
                Program.deadline <= in_30_days,
            )
        )
        or 0,
    }


CITY_COORDINATES = {
    "Oakland": (37.8044, -122.2712),
    "San Francisco": (37.7749, -122.4194),
    "San Jose": (37.3382, -121.8863),
    "Berkeley": (37.8715, -122.2730),
    "Fremont": (37.5485, -121.9886),
    "Alameda": (37.7652, -122.2416),
    "Richmond": (37.9358, -122.3477),
    "Hayward": (37.6688, -122.0808),
    "Palo Alto": (37.4419, -122.1430),
    "Sunnyvale": (37.3688, -122.0363),
    "Santa Clara": (37.3541, -121.9552),
    "Daly City": (37.6879, -122.4702),
    "San Mateo": (37.5630, -122.3255),
    "Redwood City": (37.4852, -122.2364),
}


@router.get("/stats/by-city")
def stats_by_city(db: Session = Depends(get_db)) -> list[dict[str, int | float | str | None]]:
    rows = db.execute(
        select(Program.city, func.count(Program.id).label("count"))
        .group_by(Program.city)
        .order_by(func.count(Program.id).desc())
    ).all()
    return [
        {
            "city": city,
            "count": int(count),
            "latitude": CITY_COORDINATES.get(city, (None, None))[0],
            "longitude": CITY_COORDINATES.get(city, (None, None))[1],
        }
        for city, count in rows
    ]


@router.post("/notifications/subscribe", response_model=None)
def subscribe_notifications(
    body: NotificationSubscribe,
    db: Session = Depends(get_db),
) -> JSONResponse | dict[str, object]:
    email = str(body.email).lower()
    if body.program_id is not None and db.get(Program, body.program_id) is None:
        return error_response(404, "Program not found")

    conditions = [Notification.email == email]
    if body.program_id is not None:
        conditions.append(Notification.program_id == body.program_id)
    else:
        conditions.append(Notification.session_id == body.session_id)
    existing = db.scalar(select(Notification).where(*conditions))
    if existing is not None:
        return {
            "message": "Already subscribed",
            "notification": camelize_row(columns_as_dict(existing)),
        }

    notification = Notification(
        email=email,
        session_id=body.session_id,
        program_id=body.program_id,
    )
    db.add(notification)
    db.commit()
    db.refresh(notification)
    return JSONResponse(
        status_code=201,
        content={
            "message": "Subscribed successfully",
            "notification": NotificationResponse.encode(notification),
        },
    )


class NotificationResponse:
    @staticmethod
    def encode(notification: Notification) -> dict[str, object]:
        row = camelize_row(columns_as_dict(notification))
        created_at = row.get("createdAt")
        if hasattr(created_at, "isoformat"):
            row["createdAt"] = created_at.isoformat()
        return row


@router.get("/notifications/count", response_model=None)
def notification_count(
    session_id: str | None = Query(default=None, alias="sessionId"),
    db: Session = Depends(get_db),
) -> dict[str, object] | JSONResponse:
    if not session_id or len(session_id) > 128:
        return error_response(400, "sessionId required")
    count = db.scalar(
        select(func.count()).select_from(Notification).where(Notification.session_id == session_id)
    ) or 0
    bookmarked_programs = db.execute(
        select(Bookmark.program_id, Program.deadline, Program.title)
        .join(Program, Bookmark.program_id == Program.id)
        .where(Bookmark.session_id == session_id)
    ).all()
    deadline_soon = []
    today = date.today()
    for program_id, deadline, title in bookmarked_programs:
        if not deadline:
            continue
        try:
            days_left = (date.fromisoformat(deadline) - today).days
        except ValueError:
            continue
        if 0 <= days_left <= 30:
            deadline_soon.append(
                {"programId": program_id, "deadline": deadline, "title": title}
            )
    return {"count": int(count), "deadlineSoon": deadline_soon}


@router.post("/submissions", status_code=status.HTTP_201_CREATED)
def submit_program(body: SubmissionCreate, db: Session = Depends(get_db)) -> dict[str, object]:
    submission = Submission(**database_values(body), status="pending")
    db.add(submission)
    db.commit()
    return {"ok": True, "message": "Submission received! We'll review it shortly."}
