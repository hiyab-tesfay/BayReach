from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, HttpUrl
from pydantic.alias_generators import to_camel


class CamelModel(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        from_attributes=True,
        str_strip_whitespace=True,
    )


class ProgramWrite(CamelModel):
    title: str = Field(min_length=1, max_length=200)
    organization: str = Field(min_length=1, max_length=200)
    category: str = Field(min_length=1, max_length=100)
    type: str = Field(min_length=1, max_length=100)
    city: str = Field(min_length=1, max_length=100)
    district: str | None = Field(default=None, max_length=100)
    is_free: bool = False
    cost: str | None = Field(default=None, max_length=100)
    grade_min: int = Field(default=9, ge=9, le=12)
    grade_max: int = Field(default=12, ge=9, le=12)
    description: str = Field(min_length=1, max_length=5000)
    application_url: HttpUrl
    deadline: str | None = None
    start_date: str | None = None
    end_date: str | None = None
    career_pathway: str | None = Field(default=None, max_length=200)
    tags: list[str] = Field(default_factory=list)
    is_featured: bool = False
    image_url: str | None = None


class ProgramOut(CamelModel):
    id: int
    title: str
    organization: str
    category: str
    type: str
    city: str
    district: str | None = None
    is_free: bool
    cost: str | None = None
    grade_min: int
    grade_max: int
    description: str
    application_url: str
    deadline: str | None = None
    start_date: str | None = None
    end_date: str | None = None
    career_pathway: str | None = None
    tags: list[str] = Field(default_factory=list)
    latitude: float | None = None
    longitude: float | None = None
    is_featured: bool = False
    average_rating: float | None = None
    review_count: int = 0
    image_url: str | None = None
    created_at: datetime


class CategoryOut(CamelModel):
    id: int
    name: str
    slug: str
    icon: str
    description: str
    count: int = 0


class BookmarkCreate(CamelModel):
    program_id: int = Field(gt=0)
    session_id: str = Field(min_length=1, max_length=128)


class BookmarkOut(CamelModel):
    id: int
    program_id: int
    session_id: str
    created_at: datetime
    program: ProgramOut | None = None


class ReviewCreate(CamelModel):
    program_id: int = Field(gt=0)
    rating: int
    comment: str = Field(min_length=1, max_length=5000)
    reviewer_name: str = Field(min_length=1, max_length=200)
    grade_level: int | None = Field(default=None, ge=9, le=12)


class ReviewOut(CamelModel):
    id: int
    program_id: int
    rating: int
    comment: str
    reviewer_name: str
    grade_level: int | None = None
    created_at: datetime


class NotificationSubscribe(CamelModel):
    email: EmailStr
    session_id: str = Field(min_length=1, max_length=128)
    program_id: int | None = Field(default=None, gt=0)


class SubmissionCreate(CamelModel):
    org_name: str = Field(min_length=1, max_length=200)
    contact_name: str = Field(min_length=1, max_length=200)
    contact_email: EmailStr
    title: str = Field(min_length=1, max_length=200)
    category: str = Field(min_length=1, max_length=100)
    type: str = Field(min_length=1, max_length=100)
    city: str = Field(min_length=1, max_length=100)
    is_free: bool = False
    cost: str | None = Field(default=None, max_length=100)
    grade_min: int = Field(default=9, ge=9, le=12)
    grade_max: int = Field(default=12, ge=9, le=12)
    description: str = Field(min_length=10, max_length=5000)
    application_url: HttpUrl
    deadline: str | None = None
    start_date: str | None = None
    end_date: str | None = None
    career_pathway: str | None = Field(default=None, max_length=200)


class ChangePassword(CamelModel):
    current_password: str | None = None
    new_password: str | None = None


class RejectSubmission(CamelModel):
    notes: str | None = None


class ChatHistoryItem(CamelModel):
    role: Literal["user", "assistant"]
    content: str = Field(max_length=1200)


class ChatRequest(CamelModel):
    message: str = Field(min_length=1, max_length=800)
    history: list[ChatHistoryItem] = Field(default_factory=list, max_length=8)


def database_values(payload: BaseModel) -> dict[str, object]:
    """Convert Pydantic URL/email values to database-safe primitives."""
    return payload.model_dump(mode="json", by_alias=False)
