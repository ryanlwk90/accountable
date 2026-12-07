"""Supabase JWT verification and current-user dependency."""

import os
from functools import lru_cache

import jwt
from fastapi import HTTPException, Request

_UNAUTHORIZED = HTTPException(status_code=401, detail="Not authenticated.")


@lru_cache(maxsize=4)
def _jwks_client(supabase_url: str) -> jwt.PyJWKClient:
    jwks_url = f"{supabase_url.rstrip('/')}/auth/v1/.well-known/jwks.json"
    return jwt.PyJWKClient(jwks_url)


def _verify_supabase_token(token: str) -> dict:
    secret = os.environ.get("SUPABASE_JWT_SECRET")
    if secret:
        return jwt.decode(token, secret, algorithms=["HS256"], audience="authenticated")

    supabase_url = os.environ.get("SUPABASE_URL")
    if supabase_url:
        signing_key = _jwks_client(supabase_url).get_signing_key_from_jwt(token)
        return jwt.decode(token, signing_key.key, algorithms=["RS256", "ES256"], audience="authenticated")

    raise _UNAUTHORIZED


def _test_user(token: str) -> str | None:
    if os.environ.get("ACCOUNTABLE_AUTH_MODE") != "test":
        return None
    if token == "test-token":
        return "test@example.com"
    if token.startswith("test-user:") and len(token) > len("test-user:"):
        return token.removeprefix("test-user:")
    return None


def get_current_user(request: Request) -> str:
    header = request.headers.get("authorization", "")
    scheme, _, token = header.partition(" ")
    if scheme.lower() != "bearer" or not token:
        raise _UNAUTHORIZED

    test_email = _test_user(token)
    if test_email is not None:
        return test_email

    try:
        payload = _verify_supabase_token(token)
    except jwt.PyJWTError as exc:
        raise _UNAUTHORIZED from exc

    user = payload.get("email") or payload.get("sub")
    if not isinstance(user, str) or not user:
        raise _UNAUTHORIZED
    return user
