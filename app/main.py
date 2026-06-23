from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from app.database import Base, engine
from app.routers.course import router
from app.routers.ui import router as ui_router

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI Learning Platform"
)

app.mount("/static", StaticFiles(directory="app/static"), name="static")

app.include_router(ui_router)
app.include_router(router)

