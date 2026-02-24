import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')


def test_health_check():
    resp = requests.get(f"{BASE_URL}/api/health")
    assert resp.status_code == 200
    assert resp.json().get("status") == "healthy"


def test_send_otp(api_client):
    resp = api_client.post(f"{BASE_URL}/api/auth/send-otp", json={"phone": "+919999000001"})
    assert resp.status_code == 200
    data = resp.json()
    assert data.get("status") == "pending"
    assert data.get("demo_code") == "123456"


def test_verify_otp_valid(api_client):
    # Send first
    api_client.post(f"{BASE_URL}/api/auth/send-otp", json={"phone": "+919999000002"})
    # Verify
    resp = api_client.post(f"{BASE_URL}/api/auth/verify-otp", json={"phone": "+919999000002", "code": "123456"})
    assert resp.status_code == 200
    data = resp.json()
    assert data.get("valid") is True
    assert "token" in data
    assert "user" in data


def test_verify_otp_invalid(api_client):
    api_client.post(f"{BASE_URL}/api/auth/send-otp", json={"phone": "+919999000003"})
    resp = api_client.post(f"{BASE_URL}/api/auth/verify-otp", json={"phone": "+919999000003", "code": "000000"})
    assert resp.status_code == 400


def test_get_me_authenticated(auth_client):
    resp = auth_client.get(f"{BASE_URL}/api/auth/me")
    assert resp.status_code == 200
    data = resp.json()
    assert "user_id" in data
    assert "name" in data


def test_get_me_unauthenticated(api_client):
    resp = api_client.get(f"{BASE_URL}/api/auth/me")
    assert resp.status_code == 401


def test_admin_login_valid(api_client):
    resp = api_client.post(f"{BASE_URL}/api/admin/login", json={"email": "admin@propz.in", "password": "Propz@2026"})
    assert resp.status_code == 200
    data = resp.json()
    assert "token" in data
    assert "admin" in data
    assert data["admin"]["email"] == "admin@propz.in"


def test_admin_login_invalid(api_client):
    resp = api_client.post(f"{BASE_URL}/api/admin/login", json={"email": "admin@propz.in", "password": "wrongpassword"})
    assert resp.status_code == 401
