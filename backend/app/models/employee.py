
from sqlalchemy import Column, Integer, String, Boolean
from app.database import Base


class Employee(Base):
    __tablename__ = "employees"

    id = Column(Integer, primary_key=True, index=True)

    employee_id = Column(String(50), unique=True, index=True, nullable=False)

    name = Column(String(100), nullable=False)

    email = Column(String(100), unique=True, nullable=True)

    department = Column(String(100), nullable=True)

    designation = Column(String(100), nullable=True)

    phone = Column(String(20), nullable=True)

    is_active = Column(Boolean, default=True)
