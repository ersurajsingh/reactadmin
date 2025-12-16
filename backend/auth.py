from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from jose import jwt
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import os
from dotenv import load_dotenv
import hashlib

load_dotenv()

router = APIRouter(prefix="/auth")

class LoginRequest(BaseModel):
    username: str
    password: str

SECRET_KEY = os.getenv("SECRET_KEY", "fallback_secret_key")
security = HTTPBearer()

def hash_password(password: str) -> str:
    """SHA256 hash for demo - in production use bcrypt/argon2"""
    return hashlib.sha256(password.encode()).hexdigest()

# User credentials with SHA256 hashed passwords
# For production: use bcrypt/argon2 and store in database
USERS_DB = {
    "admin": {
        "password_hash": os.getenv("ADMIN_PASSWORD_HASH", hash_password("admin")),
        "account_role": "admin"
    },
    "corp_admin": {
        "password_hash": os.getenv("CORP_ADMIN_PASSWORD_HASH", hash_password("corp_admin")),
        "account_role": "corporate_admin"
    }
}

@router.post("/login")
async def login(request: LoginRequest):
    user = USERS_DB.get(request.username)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Verify password hash
    if hash_password(request.password) != user["password_hash"]:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Generate JWT token
    token_data = {"sub": request.username, "role": user["account_role"]}
    token = jwt.encode(token_data, SECRET_KEY, algorithm="HS256")
    
    return {"token": token, "account_role": user["account_role"]}

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        username = payload.get("sub")
        role = payload.get("role")
        if not username or not role:
            raise HTTPException(status_code=401, detail="Invalid token")
        return {"username": username, "account_role": role}
    except:
        raise HTTPException(status_code=401, detail="Invalid token")

def get_current_admin_user(user = Depends(get_current_user)):
    if user["account_role"] != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    return user

def get_current_admin_or_corporate_user(user = Depends(get_current_user)):
    if user["account_role"] not in ["admin", "corporate_admin"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    return user