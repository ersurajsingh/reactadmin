from pydantic import BaseModel, EmailStr, Field
from typing import Literal, Optional
from uuid import UUID
from datetime import datetime

class UserCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100, strip_whitespace=True)
    email: EmailStr
    role: Literal['manager', 'developer']
    status: Literal['active', 'inactive']
    account_role: Literal['admin', 'corporate_admin', 'end_user']

class UserRead(BaseModel):
    id: UUID
    name: str
    email: str
    role: str
    status: str
    account_role: str
    created_at: datetime
    updated_at: datetime

class UserUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=100, strip_whitespace=True)
    email: Optional[EmailStr] = None
    role: Optional[Literal['manager', 'developer']] = None
    status: Optional[Literal['active', 'inactive']] = None
    account_role: Optional[Literal['admin', 'corporate_admin', 'end_user']] = None