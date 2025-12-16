from sqlalchemy import Column, String, DateTime, func, Enum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.ext.declarative import declarative_base
from enum import Enum as PyEnum
import uuid

Base = declarative_base()

class RoleEnum(PyEnum):
    MANAGER = 'manager'
    DEVELOPER = 'developer'

class StatusEnum(PyEnum):
    ACTIVE = 'active'
    INACTIVE = 'inactive'

class AccountRoleEnum(PyEnum):
    ADMIN = 'admin'
    CORPORATE_ADMIN = 'corporate_admin'
    END_USER = 'end_user'

class User(Base):
    __tablename__ = 'users'

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False)
    role = Column(Enum(RoleEnum), nullable=False)
    status = Column(Enum(StatusEnum), nullable=False)
    account_role = Column(Enum(AccountRoleEnum), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())