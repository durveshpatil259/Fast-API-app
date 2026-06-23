from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models import Course
from app.schemas import CourseCreate

router = APIRouter(
    prefix="/courses",
    tags=["Courses"]
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/")
def get_courses(
        db: Session = Depends(get_db)
):
    return db.query(Course).all()

@router.post("/")
def add_course(
        course: CourseCreate,
        db: Session = Depends(get_db)
):

    new_course = Course(**course.model_dump())

    db.add(new_course)
    db.commit()
    db.refresh(new_course)

    return new_course

@router.get("/search/level/{level}")
def search_by_level(
        level: str,
        db: Session = Depends(get_db)
):

    return db.query(Course)\
             .filter(Course.level == level)\
             .all()

@router.get("/search/price/{price}")
def search_by_price(
        price: float,
        db: Session = Depends(get_db)
):

    return db.query(Course)\
             .filter(Course.price < price)\
             .all()

@router.get("/{course_id}")
def get_course(
        course_id: int,
        db: Session = Depends(get_db)
):

    course = db.query(Course)\
               .filter(Course.id == course_id)\
               .first()

    if not course:
        raise HTTPException(
            status_code=404,
            detail="Course Not Found"
        )

    return course

@router.put("/{course_id}")
def update_course(
        course_id: int,
        updated_course: CourseCreate,
        db: Session = Depends(get_db)
):

    course = db.query(Course)\
               .filter(Course.id == course_id)\
               .first()

    if not course:
        raise HTTPException(
            status_code=404,
            detail="Course Not Found"
        )

    for key, value in updated_course.model_dump().items():
        setattr(course, key, value)

    db.commit()
    db.refresh(course)

    return course

@router.delete("/{course_id}")
def delete_course(
        course_id: int,
        db: Session = Depends(get_db)
):

    course = db.query(Course)\
               .filter(Course.id == course_id)\
               .first()

    if not course:
        raise HTTPException(
            status_code=404,
            detail="Course Not Found"
        )

    db.delete(course)
    db.commit()

    return {
        "message":
        "Course Deleted Successfully"
    }
