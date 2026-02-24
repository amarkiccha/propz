import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')


@pytest.fixture
def api_client():
    session = requests.Session()
    session.headers.update({"Content-Type": "application/json"})
    return session


@pytest.fixture
def user_token(api_client):
    """Get user auth token via OTP demo mode"""
    # Send OTP
    resp = api_client.post(f"{BASE_URL}/api/auth/send-otp", json={"phone": "+919000000001"})
    assert resp.status_code == 200
    # Verify with demo code
    resp = api_client.post(f"{BASE_URL}/api/auth/verify-otp", json={"phone": "+919000000001", "code": "123456"})
    if resp.status_code == 200:
        return resp.json().get("token")
    pytest.skip("User auth failed")


@pytest.fixture
def admin_token(api_client):
    """Get admin token"""
    resp = api_client.post(f"{BASE_URL}/api/admin/login", json={"email": "admin@propz.in", "password": "Propz@2026"})
    if resp.status_code == 200:
        return resp.json().get("token")
    pytest.skip("Admin auth failed")


@pytest.fixture
def auth_client(api_client, user_token):
    api_client.headers.update({"Authorization": f"Bearer {user_token}"})
    return api_client


@pytest.fixture
def admin_client(api_client, admin_token):
    api_client.headers.update({"Authorization": f"Bearer {admin_token}"})
    return api_client
