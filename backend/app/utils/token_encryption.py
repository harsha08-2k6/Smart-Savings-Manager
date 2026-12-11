import base64
import os
from cryptography.fernet import Fernet
from app.config import settings


def get_fernet() -> Fernet:
    """Get Fernet cipher for encryption"""
    key = settings.TOKEN_ENCRYPTION_KEY
    if not key:
        raise ValueError("TOKEN_ENCRYPTION_KEY not set in environment")
    # Ensure key is 32 bytes for Fernet
    if len(key) != 32:
        # Pad or truncate to 32 bytes
        key = key.ljust(32, '0')[:32]
    # Fernet expects base64 encoded 32-byte key
    key_b64 = base64.urlsafe_b64encode(key.encode())
    return Fernet(key_b64)


def encrypt_token(token: str) -> bytes:
    """Encrypt token for secure storage"""
    fernet = get_fernet()
    return fernet.encrypt(token.encode())


def decrypt_token(encrypted_token: bytes) -> str:
    """Decrypt token from storage"""
    fernet = get_fernet()
    return fernet.decrypt(encrypted_token).decode()