from pydantic import BaseModel, Field
from typing import Literal


class CourseCreate(BaseModel):

    course_name: str
    instructor: str

    level: Literal[
        "Beginner",
        "Intermediate",
        "Advanced"
    ]

    duration: int = Field(
        gt=0
    )

    price: float = Field(
        ge=0
    )


class CourseResponse(CourseCreate):
    id: int

    class Config:
        from_attributes = True