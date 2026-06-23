from sqlalchemy import Column, Integer, String, Float
from .database import Base

class Course(Base):
    __tablename__ = "courses"

    id = Column(Integer, primary_key=True, index=True)
    
    course_name = Column(String)
    instructor = Column(String)
    level = Column(String)
    duration = Column(Integer)
    price = Column(Float)