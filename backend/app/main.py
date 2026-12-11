from fastapi import FastAPI

from app.database import engine, Base
from app.models.employee import Employee
from app.routes.employee import router as employee_router


app = FastAPI(
    title="Attendance Checker API",
    description="Backend API for Attendance Checker",
    version="1.0.0"
)


# Create database tables
@app.on_event("startup")
def startup():
    Base.metadata.create_all(bind=engine)


# Connect Employee Routes
app.include_router(employee_router)


@app.get("/")
def home():
    return {
        "message": "Attendance Checker Backend is Running!",
        "status": "Success"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "database": "connected"
    }
