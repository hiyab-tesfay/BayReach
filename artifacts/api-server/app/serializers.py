from typing import Any

from .models import Program
from .schemas import ProgramOut


def program_out(
    program: Program,
    average_rating: float | None = None,
    review_count: int = 0,
) -> ProgramOut:
    return ProgramOut.model_validate(program).model_copy(
        update={
            "average_rating": average_rating,
            "review_count": review_count,
        }
    )


def camelize_key(key: str) -> str:
    first, *rest = key.split("_")
    return first + "".join(part.capitalize() for part in rest)


def camelize_row(row: dict[str, Any]) -> dict[str, Any]:
    return {camelize_key(key): value for key, value in row.items()}
