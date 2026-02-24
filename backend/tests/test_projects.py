import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')


def test_get_projects_list(api_client):
    resp = api_client.get(f"{BASE_URL}/api/projects")
    assert resp.status_code == 200
    data = resp.json()
    assert "projects" in data
    assert "total" in data
    assert data["total"] >= 1
    assert len(data["projects"]) >= 1


def test_get_projects_with_filters(api_client):
    resp = api_client.get(f"{BASE_URL}/api/projects?property_type=Apartment&limit=5")
    assert resp.status_code == 200
    data = resp.json()
    # All returned should be apartments
    for p in data.get("projects", []):
        assert p.get("property_type") == "Apartment"


def test_get_featured_projects(api_client):
    resp = api_client.get(f"{BASE_URL}/api/projects/featured")
    assert resp.status_code == 200
    data = resp.json()
    assert "projects" in data
    assert isinstance(data["projects"], list)


def test_get_project_areas(api_client):
    resp = api_client.get(f"{BASE_URL}/api/projects/areas")
    assert resp.status_code == 200
    data = resp.json()
    assert "areas" in data
    assert len(data["areas"]) >= 1


def test_get_project_by_slug(api_client):
    # Get a project first
    resp = api_client.get(f"{BASE_URL}/api/projects?limit=1")
    projects = resp.json().get("projects", [])
    assert len(projects) >= 1
    
    slug = projects[0]["slug"]
    resp = api_client.get(f"{BASE_URL}/api/projects/{slug}")
    assert resp.status_code == 200
    data = resp.json()
    assert data["slug"] == slug
    assert "name" in data
    assert "developer" in data
    assert "amenities" in data


def test_get_project_invalid_slug(api_client):
    resp = api_client.get(f"{BASE_URL}/api/projects/nonexistent-project-slug-xyz")
    assert resp.status_code == 404


def test_compare_projects(api_client):
    resp = api_client.get(f"{BASE_URL}/api/projects?limit=2")
    projects = resp.json().get("projects", [])
    assert len(projects) >= 2
    
    ids = [p["project_id"] for p in projects[:2]]
    resp = api_client.post(f"{BASE_URL}/api/projects/compare", json={"project_ids": ids})
    assert resp.status_code == 200
    data = resp.json()
    assert "projects" in data
    assert len(data["projects"]) == 2


def test_search_projects(api_client):
    resp = api_client.get(f"{BASE_URL}/api/projects?search=Sobha")
    assert resp.status_code == 200
    data = resp.json()
    assert "projects" in data


def test_shortlist_add_get_delete(auth_client, api_client):
    # Get a project
    resp = api_client.get(f"{BASE_URL}/api/projects?limit=1")
    project_id = resp.json()["projects"][0]["project_id"]
    
    # Add to shortlist
    resp = auth_client.post(f"{BASE_URL}/api/user/shortlist/{project_id}")
    assert resp.status_code in [200, 201]
    
    # Get shortlist
    resp = auth_client.get(f"{BASE_URL}/api/user/shortlist")
    assert resp.status_code == 200
    data = resp.json()
    assert "shortlist" in data
    assert any(s["project_id"] == project_id for s in data.get("shortlist", []))
    
    # Remove from shortlist
    resp = auth_client.delete(f"{BASE_URL}/api/user/shortlist/{project_id}")
    assert resp.status_code == 200


def test_shortlist_requires_auth(api_client):
    resp = api_client.get(f"{BASE_URL}/api/user/shortlist")
    assert resp.status_code == 401
