import jwt
from fastapi.security import OAuth2PasswordBearer
from pwdlib import PasswordHash
from app.schemas.config import settings
from datetime import UTC, datetime, timedelta



password_hash = PasswordHash.recommended()

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/users/token", auto_error=False)


def hash_password(password: str) ->  str:
    return password_hash.hash(password)



def verify_password(plain_password: str, hash_password: str) -> bool:
    return password_hash.verify(plain_password, hash_password)



# Create a JWT access token
def create_access_token(data: dict, expires_delta: timedelta | None = None) -> str:
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(UTC) + expires_delta
    else:
        expire = datetime.now(UTC) + timedelta(
            minutes=settings.access_token_expire_minutes
        )
    to_encode.update({"exp" : expire})
    encode_jwt = jwt.encode(
        to_encode,
        settings.secret_key.get_secret_value(),
        algorithm=settings.algorithm
    )
    return encode_jwt



#Verify access token nd return the subject (user id) if valide
def verify_access_token(token: str) -> str | None:
    try:
        payload = jwt.decode(
            token,
            settings.secret_key.get_secret_value(),
            algorithms=[settings.algorithm],
            options={"require" : ["exp" , "sub"]}
        )
    except jwt.InvalidTokenError:
        return None
    else:
        return payload.get("sub")