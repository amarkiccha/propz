import pytest
import requests
import os
from datetime import datetime, timedelta

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')


def test_admin_get_me(admin_client):
    resp = admin_client.get(f"{BASE_URL}/api/admin/me")
    assert resp.status_code == 200
    data = resp.json()
    assert data["email"] == "admin@propz.in"
    assert "admin_id" in data


def test_admin_get_analytics(admin_client):
    resp = admin_client.get(f"{BASE_URL}/api/admin/analytics")
    assert resp.status_code == 200
    data = resp.json()
    assert "total_projects" in data
    assert "total_leads" in data
    assert "total_users" in data
    assert data["total_projects"] >= 1


def test_admin_get_projects(admin_client):
    resp = admin_client.get(f"{BASE_URL}/api/admin/projects")
    assert resp.status_code == 200
    data = resp.json()
    assert "projects" in data
    assert len(data["projects"]) >= 1


def test_admin_get_leads(admin_client):
    resp = admin_client.get(f"{BASE_URL}/api/admin/leads")
    assert resp.status_code == 200
    data = resp.json()
    assert "leads" in data


def test_lead_creation(api_client):
    # Get a project for reference
    resp = api_client.get(f"{BASE_URL}/api/projects?limit=1")
    project = resp.json()["projects"][0]
    
    resp = api_client.post(f"{BASE_URL}/api/leads", json={
        "project_id": project["project_id"],
        "project_name": project["name"],
        "source": "whatsapp",
        "name": "TEST_Lead User",
        "phone": "+919876543210",
        "message": "Interested in the property"
    })
    assert resp.status_code in [200, 201]
    data = resp.json()
    assert "lead_id" in data
    return data["lead_id"]


def test_admin_update_lead_status(admin_client, api_client):
    # Create a lead
    resp = api_client.get(f"{BASE_URL}/api/projects?limit=1")
    project = resp.json()["projects"][0]
    
    lead_resp = api_client.post(f"{BASE_URL}/api/leads", json={
        "project_id": project["project_id"],
        "project_name": project["name"],
        "source": "form",
        "name": "TEST_Update Lead",
        "phone": "+919000000099"
    })
    assert lead_resp.status_code in [200, 201]
    lead_id = lead_resp.json()["lead_id"]
    
    # Update status
    resp = admin_client.put(f"{BASE_URL}/api/admin/leads/{lead_id}", json={"status": "contacted"})
    assert resp.status_code == 200
    # API returns a message confirmation
    data = resp.json()
    assert "message" in data or data.get("status") == "contacted"


def test_site_visit_create_and_get(auth_client):
    # Get shortlisted projects
    resp = auth_client.get(f"{BASE_URL}/api/user/shortlist")
    projects_from_shortlist = resp.json().get("shortlist", [])
    
    # Get any project
    resp = auth_client.get(f"https://propz-bengaluru.preview.emergentagent.com/api/projects?limit=1")
    if resp.status_code != 200:
        import requests as r
        resp = r.get(f"{BASE_URL}/api/projects?limit=1")
    
    project_ids = [p["project_id"] for p in resp.json().get("projects", [])][:1]
    if not project_ids:
        pytest.skip("No projects available")
    
    future_date = (datetime.now() + timedelta(days=7)).strftime("%Y-%m-%d")
    
    resp = auth_client.post(f"{BASE_URL}/api/user/site-visits", json={
        "projects": project_ids,
        "visit_date": future_date,
        "visit_time": "10:00 AM",
        "notes": "TEST visit"
    })
    assert resp.status_code in [200, 201]
    data = resp.json()
    # API returns {"message": "...", "visit": {...}}
    visit_data = data.get("visit", data)
    assert "visit_id" in visit_data
    visit_id = visit_data["visit_id"]
    
    # Get visits
    resp = auth_client.get(f"{BASE_URL}/api/user/site-visits")
    assert resp.status_code == 200
    visits = resp.json().get("visits", [])
    assert any(v["visit_id"] == visit_id for v in visits)
    
    # Cancel/delete visit
    resp = auth_client.delete(f"{BASE_URL}/api/user/site-visits/{visit_id}")
    assert resp.status_code == 200


def test_admin_requires_auth(api_client):
    resp = api_client.get(f"{BASE_URL}/api/admin/analytics")
    assert resp.status_code == 401
