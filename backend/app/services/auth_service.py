from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.permissions import Role, get_permissions_for_role
from app.core.security import (
    create_access_token,
    get_password_hash,
    verify_password,
)
from app.models.user import User
from app.schemas.auth import (
    LoginRequest,
    RegisterRequest,
    TokenResponse,
    UserResponse,
)
ALLOWED_ROLES = {"creator", "agency", "marketing_team", "admin"}



def get_user_by_email(db: Session, email: str) -> User | None:
    """Fetch a user from PostgreSQL by normalized email."""
    return db.query(User).filter(User.email == email.lower().strip()).first()


def build_user_response(user: User) -> UserResponse:
    """Convert a SQLAlchemy User model into a UserResponse schema with RBAC permissions."""
    role_enum = Role(user.role)
    return UserResponse(
        id=user.id,
        full_name=user.full_name,
        email=user.email,
        role=role_enum.value,
        is_active=user.is_active,
        permissions=get_permissions_for_role(role_enum),
        created_at=user.created_at,
    )


def build_token_response(user: User) -> TokenResponse:
    """Generate a JWT access token and wrap it with the serialized UserResponse."""
    access_token = create_access_token(
        subject=str(user.id),
        role=user.role,
    )
    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=build_user_response(user),
    )


def register_creator(db: Session, payload: RegisterRequest) -> TokenResponse:
    """Register a new user with the default `creator` role and return a JWT."""
    normalized_email = payload.email.lower().strip()

    existing_user = get_user_by_email(db, normalized_email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email already exists.",
        )

    selected_role = (payload.role or "creator").strip().lower()
    if selected_role not in ALLOWED_ROLES:
        selected_role = "creator"

    
    new_user = User(
        full_name=payload.full_name.strip(),
        email=normalized_email,
        hashed_password=get_password_hash(payload.password),
        role=selected_role,
        is_active=True,
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return build_token_response(new_user)


def authenticate_user(db: Session, payload: LoginRequest) -> TokenResponse:
    """Verify credentials and return a signed JWT if valid and active."""
    user = get_user_by_email(db, payload.email)

    if not user or not user.hashed_password:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not verify_password(payload.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is inactive.",
        )

    return build_token_response(user)