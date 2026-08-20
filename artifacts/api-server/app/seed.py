import json
from pathlib import Path

from sqlalchemy import select

from .database import SessionLocal, create_schema
from .models import Category, Program

SEED_DATA_PATH = Path(__file__).with_name("seed_data.json")


def snake_case(name: str) -> str:
    return "".join(
        f"_{character.lower()}" if character.isupper() else character for character in name
    )


def load_seed_data() -> dict[str, list[dict[str, object]]]:
    with SEED_DATA_PATH.open(encoding="utf-8") as seed_file:
        return json.load(seed_file)


def seed() -> tuple[int, int]:
    create_schema()
    data = load_seed_data()
    with SessionLocal() as db:
        existing_slugs = set(db.scalars(select(Category.slug)).all())
        new_categories = [
            Category(**{snake_case(key): value for key, value in item.items()})
            for item in data["categories"]
            if item["slug"] not in existing_slugs
        ]
        db.add_all(new_categories)

        existing_titles = set(db.scalars(select(Program.title)).all())
        new_programs = [
            Program(**{snake_case(key): value for key, value in item.items()})
            for item in data["programs"]
            if item["title"] not in existing_titles
        ]
        db.add_all(new_programs)
        db.commit()
    return len(new_categories), len(new_programs)


if __name__ == "__main__":
    category_count, program_count = seed()
    print(f"Seeded {category_count} categories and {program_count} opportunities.")
