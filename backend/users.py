from fastapi import APIRouter, Query, Response, Depends, HTTPException, UploadFile, File
from typing import Optional
from schemas import UserRead, UserCreate, UserUpdate
from auth import get_current_admin_user, get_current_admin_or_corporate_user, get_current_user
import uuid
from datetime import datetime
import csv
import io

router = APIRouter(prefix="/api/v1")

# Mock users data (in a real app, this would come from database)
mock_users = [
    UserRead(
        id=uuid.uuid4(),
        name=f"User {i}",
        email=f"user{i}@example.com",
        role="manager" if i % 2 == 0 else "developer",
        status="active" if i % 3 != 0 else "inactive",
        account_role="admin" if i % 4 == 0 else "corporate_admin" if i % 4 == 1 else "end_user",
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow()
    ) for i in range(1, 101)  # 100 mock users
]

@router.get("/users", response_model=list[UserRead])
async def get_users(
    response: Response,
    _start: int = Query(0, alias="_start"),
    _end: int = Query(10, alias="_end"),
    _sort: Optional[str] = Query(None, alias="_sort"),
    _order: Optional[str] = Query("ASC", alias="_order"),
    q: Optional[str] = Query(None),
    name: Optional[str] = Query(None),
    email: Optional[str] = Query(None),
    role: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    account_role: Optional[str] = Query(None),
    current_user = Depends(get_current_admin_or_corporate_user)  # Admin or Corporate Admin
):
    # Start with all users
    users = mock_users.copy()
    
    # Apply filters
    if q:
        users = [u for u in users if q.lower() in u.name.lower() or q.lower() in u.email.lower()]
    
    if name:
        users = [u for u in users if name.lower() in u.name.lower()]
    
    if email:
        users = [u for u in users if email.lower() in u.email.lower()]
    
    if role:
        users = [u for u in users if u.role == role]
    
    if status:
        users = [u for u in users if u.status == status]
    
    if account_role:
        users = [u for u in users if u.account_role == account_role]
    
    # Apply sorting
    if _sort:
        reverse = _order.upper() == "DESC"
        if _sort == "name":
            users.sort(key=lambda u: u.name, reverse=reverse)
        elif _sort == "email":
            users.sort(key=lambda u: u.email, reverse=reverse)
        elif _sort == "role":
            users.sort(key=lambda u: u.role, reverse=reverse)
        elif _sort == "status":
            users.sort(key=lambda u: u.status, reverse=reverse)
        elif _sort == "account_role":
            users.sort(key=lambda u: u.account_role, reverse=reverse)
        elif _sort == "created_at":
            users.sort(key=lambda u: u.created_at, reverse=reverse)
        elif _sort == "updated_at":
            users.sort(key=lambda u: u.updated_at, reverse=reverse)
    
    # Get total count before pagination
    total = len(users)
    
    # Apply pagination
    paginated_users = users[_start:_end]
    
    # Set Content-Range header
    response.headers["Content-Range"] = f"users {_start}-{_end-1}/{total}"
    
    return paginated_users

@router.get("/users/export")
async def export_users(
    _sort: Optional[str] = Query(None, alias="_sort"),
    _order: Optional[str] = Query("ASC", alias="_order"),
    q: Optional[str] = Query(None),
    name: Optional[str] = Query(None),
    email: Optional[str] = Query(None),
    role: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    account_role: Optional[str] = Query(None),
    current_user = Depends(get_current_admin_user)  # Admin only
):
    # Start with all users
    users = mock_users.copy()
    
    # Apply filters (same as list endpoint)
    if q:
        users = [u for u in users if q.lower() in u.name.lower() or q.lower() in u.email.lower()]
    
    if name:
        users = [u for u in users if name.lower() in u.name.lower()]
    
    if email:
        users = [u for u in users if email.lower() in u.email.lower()]
    
    if role:
        users = [u for u in users if u.role == role]
    
    if status:
        users = [u for u in users if u.status == status]
    
    if account_role:
        users = [u for u in users if u.account_role == account_role]
    
    # Apply sorting (same as list endpoint)
    if _sort:
        reverse = _order.upper() == "DESC"
        if _sort == "name":
            users.sort(key=lambda u: u.name, reverse=reverse)
        elif _sort == "email":
            users.sort(key=lambda u: u.email, reverse=reverse)
        elif _sort == "role":
            users.sort(key=lambda u: u.role, reverse=reverse)
        elif _sort == "status":
            users.sort(key=lambda u: u.status, reverse=reverse)
        elif _sort == "account_role":
            users.sort(key=lambda u: u.account_role, reverse=reverse)
        elif _sort == "created_at":
            users.sort(key=lambda u: u.created_at, reverse=reverse)
        elif _sort == "updated_at":
            users.sort(key=lambda u: u.updated_at, reverse=reverse)
    
    # Generate CSV
    output = io.StringIO()
    writer = csv.writer(output)
    
    # Write header
    writer.writerow(['id', 'name', 'email', 'role', 'status', 'account_role', 'created_at', 'updated_at'])
    
    # Write data
    for user in users:
        writer.writerow([
            str(user.id),
            user.name,
            user.email,
            user.role,
            user.status,
            user.account_role,
            user.created_at.isoformat(),
            user.updated_at.isoformat()
        ])
    
    csv_content = output.getvalue()
    output.close()
    
    # Return CSV file
    return Response(
        content=csv_content,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=users.csv"}
    )

@router.post("/users/bulk")
async def bulk_create_users(
    file: UploadFile = File(...),
    current_user = Depends(get_current_admin_user)  # Admin only
):
    # Read CSV content
    content = await file.read()
    csv_content = content.decode('utf-8')
    
    # Parse CSV
    csv_reader = csv.DictReader(io.StringIO(csv_content))
    
    processed = 0
    created = 0
    errors = []
    
    for row_num, row in enumerate(csv_reader, start=2):  # Row 1 is header
        processed += 1
        try:
            # Validate with Pydantic
            user_data = UserCreate(**row)
            
            # Check for duplicate email (simple check for mock data)
            if any(u.email == user_data.email for u in mock_users):
                raise ValueError(f"Email {user_data.email} already exists")
            
            # Create new user
            new_user = UserRead(
                id=uuid.uuid4(),
                name=user_data.name,
                email=user_data.email,
                role=user_data.role,
                status=user_data.status,
                account_role=user_data.account_role,
                created_at=datetime.utcnow(),
                updated_at=datetime.utcnow()
            )
            mock_users.append(new_user)
            created += 1
            
        except Exception as e:
            errors.append({"row": row_num, "error": str(e)})
    
    return {
        "processed": processed,
        "created": created,
        "errors": errors
    }

@router.post("/users", response_model=UserRead)
async def create_user(user_data: UserCreate, current_user = Depends(get_current_admin_user)):
    new_user = UserRead(
        id=uuid.uuid4(),
        name=user_data.name,
        email=user_data.email,
        role=user_data.role,
        status=user_data.status,
        account_role=user_data.account_role,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow()
    )
    if any(user.email == user_data.email for user in mock_users):
        raise HTTPException(status_code=400, detail="Email already exists")
    mock_users.append(new_user)
    return new_user

@router.get("/users/{user_id}", response_model=UserRead)
async def get_user(user_id: str, current_user = Depends(get_current_admin_or_corporate_user)):
    user_uuid = uuid.UUID(user_id)
    for user in mock_users:
        if user.id == user_uuid:
            return user
    raise HTTPException(status_code=404, detail="User not found")

@router.put("/users/{user_id}", response_model=UserRead)
async def update_user(user_id: str, user_data: UserUpdate, current_user = Depends(get_current_user)):
    user_uuid = uuid.UUID(user_id)
    
    # Find the user
    user_index = None
    for i, u in enumerate(mock_users):
        if u.id == user_uuid:
            user_index = i
            break
    
    if user_index is None:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Check permissions
    if current_user["account_role"] == "admin":
        # Admin can update all fields
        pass
    elif current_user["account_role"] == "corporate_admin":
        # Corporate admin can only update role
        if any([user_data.name, user_data.email, user_data.status, user_data.account_role]):
            raise HTTPException(status_code=403, detail="Corporate admin can only update role")
    else:
        raise HTTPException(status_code=403, detail="Not authorized to update users")
    
    # Update the user
    user = mock_users[user_index]
    if user_data.name is not None:
        user.name = user_data.name
    if user_data.email is not None:
        user.email = user_data.email
    if user_data.role is not None:
        user.role = user_data.role
    if user_data.status is not None:
        user.status = user_data.status
    if user_data.account_role is not None:
        user.account_role = user_data.account_role
    user.updated_at = datetime.utcnow()
    
    return user

@router.delete("/users/{user_id}")
async def delete_user(user_id: str, current_user = Depends(get_current_admin_user)):
    user_uuid = uuid.UUID(user_id)
    
    # Find the user
    user_index = None
    for i, u in enumerate(mock_users):
        if u.id == user_uuid:
            user_index = i
            break
    
    if user_index is None:
        raise HTTPException(status_code=404, detail="User not found")
    
    mock_users.pop(user_index)
    return {"message": "User deleted successfully"}
