from fastapi import APIRouter, HTTPException, Depends, status
from pydantic import BaseModel
from app.schemas.auth import LoginRequest, SignupRequest, AuthResponse, UserOut
from app.services.auth import authenticate_user, create_user, generate_token, get_user_by_id
from app.dependencies import get_current_user
from app.services.google_auth import google_login


class GoogleAuthRequest(BaseModel):
    id_token: str

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/signup", response_model=AuthResponse)
async def signup(data: SignupRequest):
    """Register a new user account."""
    user = await create_user(data.name, data.email, data.password)
    token = generate_token(user.id)
    return AuthResponse(access_token=token, user=user)


@router.post("/login", response_model=AuthResponse)
async def login(data: LoginRequest):
    """Authenticate user and return access token."""
    user = await authenticate_user(data.email, data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    token = generate_token(user.id)
    return AuthResponse(access_token=token, user=user)


@router.post("/google", response_model=AuthResponse)
async def google_auth(data: GoogleAuthRequest):
    """Authenticate or register via Google Sign-In."""
    result = await google_login(data.id_token)
    if not result:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Google token",
        )
    return AuthResponse(access_token=result["access_token"], user=result["user"])


@router.get("/me", response_model=UserOut)
async def get_me(user: UserOut = Depends(get_current_user)):
    """Return the currently authenticated user's profile."""
    return user
