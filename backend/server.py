from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, Response
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import httpx
from twilio.rest import Client as TwilioClient
import jwt
import random

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Settings
JWT_SECRET = os.environ.get('JWT_SECRET', 'propz-secret-key-2026')
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_DAYS = 7

# Twilio Settings (Optional - gracefully handle if not configured)
TWILIO_ACCOUNT_SID = os.environ.get('TWILIO_ACCOUNT_SID')
TWILIO_AUTH_TOKEN = os.environ.get('TWILIO_AUTH_TOKEN')
TWILIO_VERIFY_SERVICE = os.environ.get('TWILIO_VERIFY_SERVICE')

twilio_client = None
if TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN:
    try:
        twilio_client = TwilioClient(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)
    except Exception as e:
        logging.warning(f"Twilio not configured: {e}")

# Create the main app
app = FastAPI(title="Propz Platform API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# ==================== MODELS ====================

class UserBase(BaseModel):
    user_id: str = Field(default_factory=lambda: f"user_{uuid.uuid4().hex[:12]}")
    email: Optional[str] = None
    phone: Optional[str] = None
    name: str
    picture: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    
class UserCreate(BaseModel):
    phone: str
    name: Optional[str] = None

class UserResponse(BaseModel):
    user_id: str
    email: Optional[str] = None
    phone: Optional[str] = None
    name: str
    picture: Optional[str] = None

class OTPRequest(BaseModel):
    phone: str

class OTPVerify(BaseModel):
    phone: str
    code: str

class Project(BaseModel):
    project_id: str = Field(default_factory=lambda: f"proj_{uuid.uuid4().hex[:12]}")
    name: str
    slug: str
    developer: str
    location: str
    area: str  # Whitefield, Sarjapur, etc.
    city: str = "Bengaluru"
    property_type: str  # Apartment, Villa, Plot
    status: str  # Ready to Move, Under Construction, Upcoming
    price_min: float
    price_max: float
    size_min: int  # sq ft
    size_max: int
    units_config: List[str]  # ["2 BHK", "3 BHK", "4 BHK"]
    total_units: int
    available_units: int
    possession_date: Optional[str] = None
    amenities: List[str]
    highlights: List[str]
    description: str
    images: List[str]
    floor_plans: List[str] = []
    latitude: float
    longitude: float
    nearby_landmarks: List[dict] = []  # [{"name": "Metro Station", "distance": "1.5 km"}]
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    is_featured: bool = False
    is_active: bool = True

class ProjectCreate(BaseModel):
    name: str
    slug: str
    developer: str
    location: str
    area: str
    property_type: str
    status: str
    price_min: float
    price_max: float
    size_min: int
    size_max: int
    units_config: List[str]
    total_units: int
    available_units: int
    possession_date: Optional[str] = None
    amenities: List[str]
    highlights: List[str]
    description: str
    images: List[str]
    floor_plans: List[str] = []
    latitude: float
    longitude: float
    nearby_landmarks: List[dict] = []
    is_featured: bool = False

class Shortlist(BaseModel):
    shortlist_id: str = Field(default_factory=lambda: f"sl_{uuid.uuid4().hex[:12]}")
    user_id: str
    project_id: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SiteVisit(BaseModel):
    visit_id: str = Field(default_factory=lambda: f"sv_{uuid.uuid4().hex[:12]}")
    user_id: str
    projects: List[str]  # List of project_ids
    visit_date: str
    visit_time: str
    status: str = "scheduled"  # scheduled, completed, cancelled
    route_order: List[dict] = []  # Ordered list with distances
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SiteVisitCreate(BaseModel):
    projects: List[str]
    visit_date: str
    visit_time: str
    notes: Optional[str] = None

class Lead(BaseModel):
    lead_id: str = Field(default_factory=lambda: f"lead_{uuid.uuid4().hex[:12]}")
    project_id: Optional[str] = None
    project_name: Optional[str] = None
    source: str  # whatsapp, form, site_visit
    name: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    message: Optional[str] = None
    status: str = "new"  # new, contacted, qualified, converted, lost
    assigned_to: Optional[str] = None
    notes: List[dict] = []  # [{"text": "", "created_at": "", "created_by": ""}]
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class LeadCreate(BaseModel):
    project_id: Optional[str] = None
    project_name: Optional[str] = None
    source: str
    name: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    message: Optional[str] = None

class AdminUser(BaseModel):
    admin_id: str = Field(default_factory=lambda: f"admin_{uuid.uuid4().hex[:12]}")
    email: str
    password_hash: str
    name: str
    role: str = "admin"  # admin, agent
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Session(BaseModel):
    session_id: str = Field(default_factory=lambda: f"sess_{uuid.uuid4().hex[:12]}")
    user_id: str
    session_token: str
    expires_at: datetime
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# ==================== AUTH HELPERS ====================

def create_jwt_token(user_id: str, email: Optional[str] = None, phone: Optional[str] = None) -> str:
    expiration = datetime.now(timezone.utc) + timedelta(days=JWT_EXPIRATION_DAYS)
    payload = {
        "user_id": user_id,
        "email": email,
        "phone": phone,
        "exp": expiration
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def verify_jwt_token(token: str) -> dict:
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_current_user(request: Request) -> Optional[dict]:
    # Check cookie first, then Authorization header
    token = request.cookies.get("session_token")
    if not token:
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header[7:]
    
    if not token:
        return None
    
    try:
        payload = verify_jwt_token(token)
        user = await db.users.find_one({"user_id": payload["user_id"]}, {"_id": 0})
        return user
    except:
        return None

async def require_user(request: Request) -> dict:
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Authentication required")
    return user

async def require_admin(request: Request) -> dict:
    token = request.cookies.get("admin_token")
    if not token:
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header[7:]
    
    if not token:
        raise HTTPException(status_code=401, detail="Admin authentication required")
    
    try:
        payload = verify_jwt_token(token)
        admin = await db.admin_users.find_one({"admin_id": payload["user_id"]}, {"_id": 0})
        if not admin:
            raise HTTPException(status_code=401, detail="Admin not found")
        return admin
    except:
        raise HTTPException(status_code=401, detail="Invalid admin token")

# ==================== AUTH ROUTES ====================

@api_router.post("/auth/send-otp")
async def send_otp(request: OTPRequest):
    phone = request.phone
    if not phone.startswith("+"):
        phone = f"+91{phone}"  # Default to India
    
    # Store OTP attempt
    otp_code = str(random.randint(100000, 999999))
    await db.otp_attempts.insert_one({
        "phone": phone,
        "code": otp_code,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "verified": False
    })
    
    if twilio_client and TWILIO_VERIFY_SERVICE:
        try:
            verification = twilio_client.verify.v2.services(TWILIO_VERIFY_SERVICE).verifications.create(
                to=phone, channel="sms"
            )
            return {"status": verification.status, "message": "OTP sent via SMS"}
        except Exception as e:
            logger.error(f"Twilio error: {e}")
            # Fall back to demo mode
            return {"status": "pending", "message": "Demo mode: Use code 123456", "demo_code": "123456"}
    else:
        # Demo mode - return a test code
        return {"status": "pending", "message": "Demo mode: Use code 123456", "demo_code": "123456"}

@api_router.post("/auth/verify-otp")
async def verify_otp(request: OTPVerify):
    phone = request.phone
    if not phone.startswith("+"):
        phone = f"+91{phone}"
    
    is_valid = False
    
    if twilio_client and TWILIO_VERIFY_SERVICE:
        try:
            check = twilio_client.verify.v2.services(TWILIO_VERIFY_SERVICE).verification_checks.create(
                to=phone, code=request.code
            )
            is_valid = check.status == "approved"
        except:
            # Check demo code
            is_valid = request.code == "123456"
    else:
        # Demo mode
        is_valid = request.code == "123456"
    
    if not is_valid:
        raise HTTPException(status_code=400, detail="Invalid OTP")
    
    # Find or create user
    user = await db.users.find_one({"phone": phone}, {"_id": 0})
    if not user:
        user_data = UserBase(phone=phone, name=f"User {phone[-4:]}").model_dump()
        user_data["created_at"] = user_data["created_at"].isoformat()
        await db.users.insert_one(user_data)
        user = user_data
    
    # Create session token
    token = create_jwt_token(user["user_id"], phone=phone)
    
    # Store session
    session = Session(
        user_id=user["user_id"],
        session_token=token,
        expires_at=datetime.now(timezone.utc) + timedelta(days=JWT_EXPIRATION_DAYS)
    ).model_dump()
    session["expires_at"] = session["expires_at"].isoformat()
    session["created_at"] = session["created_at"].isoformat()
    await db.user_sessions.insert_one(session)
    
    return {
        "valid": True,
        "token": token,
        "user": {
            "user_id": user["user_id"],
            "name": user.get("name"),
            "phone": user.get("phone"),
            "email": user.get("email"),
            "picture": user.get("picture")
        }
    }

@api_router.post("/auth/session")
async def exchange_session(request: Request):
    """Exchange Emergent OAuth session_id for user data"""
    body = await request.json()
    session_id = body.get("session_id")
    
    if not session_id:
        raise HTTPException(status_code=400, detail="session_id required")
    
    # Call Emergent Auth API
    async with httpx.AsyncClient() as http_client:
        try:
            response = await http_client.get(
                "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
                headers={"X-Session-ID": session_id}
            )
            if response.status_code != 200:
                raise HTTPException(status_code=401, detail="Invalid session")
            
            auth_data = response.json()
        except Exception as e:
            logger.error(f"Auth error: {e}")
            raise HTTPException(status_code=401, detail="Authentication failed")
    
    # Find or create user
    email = auth_data.get("email")
    user = await db.users.find_one({"email": email}, {"_id": 0})
    
    if not user:
        user_data = UserBase(
            email=email,
            name=auth_data.get("name", email.split("@")[0]),
            picture=auth_data.get("picture")
        ).model_dump()
        user_data["created_at"] = user_data["created_at"].isoformat()
        await db.users.insert_one(user_data)
        user = user_data
    else:
        # Update user info
        await db.users.update_one(
            {"email": email},
            {"$set": {
                "name": auth_data.get("name", user.get("name")),
                "picture": auth_data.get("picture", user.get("picture"))
            }}
        )
        user["name"] = auth_data.get("name", user.get("name"))
        user["picture"] = auth_data.get("picture", user.get("picture"))
    
    # Create JWT token
    token = create_jwt_token(user["user_id"], email=email)
    
    # Store session
    session = Session(
        user_id=user["user_id"],
        session_token=token,
        expires_at=datetime.now(timezone.utc) + timedelta(days=JWT_EXPIRATION_DAYS)
    ).model_dump()
    session["expires_at"] = session["expires_at"].isoformat()
    session["created_at"] = session["created_at"].isoformat()
    await db.user_sessions.insert_one(session)
    
    return {
        "token": token,
        "user": {
            "user_id": user["user_id"],
            "name": user.get("name"),
            "email": user.get("email"),
            "phone": user.get("phone"),
            "picture": user.get("picture")
        }
    }

@api_router.get("/auth/me")
async def get_me(request: Request):
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return {
        "user_id": user["user_id"],
        "name": user.get("name"),
        "email": user.get("email"),
        "phone": user.get("phone"),
        "picture": user.get("picture")
    }

@api_router.post("/auth/logout")
async def logout(request: Request, response: Response):
    token = request.cookies.get("session_token")
    if token:
        await db.user_sessions.delete_one({"session_token": token})
    response.delete_cookie("session_token")
    return {"message": "Logged out"}

# ==================== ADMIN AUTH ROUTES ====================

@api_router.post("/admin/login")
async def admin_login(request: Request):
    body = await request.json()
    email = body.get("email")
    password = body.get("password")
    
    admin = await db.admin_users.find_one({"email": email}, {"_id": 0})
    if not admin:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Simple password check (in production, use bcrypt)
    import hashlib
    password_hash = hashlib.sha256(password.encode()).hexdigest()
    if admin["password_hash"] != password_hash:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_jwt_token(admin["admin_id"], email=email)
    
    return {
        "token": token,
        "admin": {
            "admin_id": admin["admin_id"],
            "name": admin["name"],
            "email": admin["email"],
            "role": admin["role"]
        }
    }

@api_router.get("/admin/me")
async def get_admin_me(admin: dict = Depends(require_admin)):
    return {
        "admin_id": admin["admin_id"],
        "name": admin["name"],
        "email": admin["email"],
        "role": admin["role"]
    }

# ==================== PROJECT ROUTES ====================

@api_router.get("/projects")
async def get_projects(
    area: Optional[str] = None,
    property_type: Optional[str] = None,
    status: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    search: Optional[str] = None,
    featured: Optional[bool] = None,
    limit: int = 50,
    skip: int = 0
):
    query = {"is_active": True}
    
    if area:
        query["area"] = {"$regex": area, "$options": "i"}
    if property_type:
        query["property_type"] = {"$regex": property_type, "$options": "i"}
    if status:
        query["status"] = {"$regex": status, "$options": "i"}
    if min_price:
        query["price_min"] = {"$gte": min_price}
    if max_price:
        query["price_max"] = {"$lte": max_price}
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"developer": {"$regex": search, "$options": "i"}},
            {"location": {"$regex": search, "$options": "i"}}
        ]
    if featured:
        query["is_featured"] = True
    
    projects = await db.projects.find(query, {"_id": 0}).skip(skip).limit(limit).to_list(limit)
    total = await db.projects.count_documents(query)
    
    return {"projects": projects, "total": total}

@api_router.get("/projects/featured")
async def get_featured_projects():
    projects = await db.projects.find(
        {"is_active": True, "is_featured": True}, 
        {"_id": 0}
    ).limit(6).to_list(6)
    return {"projects": projects}

@api_router.get("/projects/areas")
async def get_areas():
    areas = await db.projects.distinct("area", {"is_active": True})
    return {"areas": sorted(areas)}

@api_router.get("/projects/{slug}")
async def get_project_by_slug(slug: str):
    project = await db.projects.find_one({"slug": slug, "is_active": True}, {"_id": 0})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project

@api_router.get("/projects/id/{project_id}")
async def get_project_by_id(project_id: str):
    project = await db.projects.find_one({"project_id": project_id}, {"_id": 0})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project

# ==================== SHORTLIST ROUTES ====================

@api_router.get("/user/shortlist")
async def get_shortlist(user: dict = Depends(require_user)):
    shortlists = await db.shortlists.find(
        {"user_id": user["user_id"]}, 
        {"_id": 0}
    ).to_list(100)
    
    # Get project details
    project_ids = [s["project_id"] for s in shortlists]
    projects = await db.projects.find(
        {"project_id": {"$in": project_ids}}, 
        {"_id": 0}
    ).to_list(100)
    
    return {"shortlist": shortlists, "projects": projects}

@api_router.post("/user/shortlist/{project_id}")
async def add_to_shortlist(project_id: str, user: dict = Depends(require_user)):
    # Check if already shortlisted
    existing = await db.shortlists.find_one({
        "user_id": user["user_id"],
        "project_id": project_id
    })
    
    if existing:
        return {"message": "Already in shortlist"}
    
    shortlist = Shortlist(user_id=user["user_id"], project_id=project_id).model_dump()
    shortlist["created_at"] = shortlist["created_at"].isoformat()
    await db.shortlists.insert_one(shortlist)
    
    return {"message": "Added to shortlist", "shortlist_id": shortlist["shortlist_id"]}

@api_router.delete("/user/shortlist/{project_id}")
async def remove_from_shortlist(project_id: str, user: dict = Depends(require_user)):
    await db.shortlists.delete_one({
        "user_id": user["user_id"],
        "project_id": project_id
    })
    return {"message": "Removed from shortlist"}

# ==================== SITE VISIT ROUTES ====================

@api_router.get("/user/site-visits")
async def get_site_visits(user: dict = Depends(require_user)):
    visits = await db.site_visits.find(
        {"user_id": user["user_id"]}, 
        {"_id": 0}
    ).sort("created_at", -1).to_list(50)
    return {"visits": visits}

@api_router.post("/user/site-visits")
async def create_site_visit(visit_data: SiteVisitCreate, user: dict = Depends(require_user)):
    # Get project details for route optimization
    projects = await db.projects.find(
        {"project_id": {"$in": visit_data.projects}}, 
        {"_id": 0}
    ).to_list(10)
    
    # Simple route ordering by latitude (north to south)
    projects_sorted = sorted(projects, key=lambda p: -p.get("latitude", 0))
    
    route_order = []
    for i, proj in enumerate(projects_sorted):
        route_order.append({
            "order": i + 1,
            "project_id": proj["project_id"],
            "project_name": proj["name"],
            "location": proj["location"],
            "latitude": proj.get("latitude"),
            "longitude": proj.get("longitude")
        })
    
    visit = SiteVisit(
        user_id=user["user_id"],
        projects=visit_data.projects,
        visit_date=visit_data.visit_date,
        visit_time=visit_data.visit_time,
        notes=visit_data.notes,
        route_order=route_order
    ).model_dump()
    visit["created_at"] = visit["created_at"].isoformat()
    
    await db.site_visits.insert_one(visit)
    
    # Create lead for each project
    for proj in projects:
        lead_data = Lead(
            project_id=proj["project_id"],
            project_name=proj["name"],
            source="site_visit",
            name=user.get("name"),
            phone=user.get("phone"),
            email=user.get("email")
        ).model_dump()
        lead_data["created_at"] = lead_data["created_at"].isoformat()
        lead_data["updated_at"] = lead_data["updated_at"].isoformat()
        await db.leads.insert_one(lead_data)
    
    # Remove MongoDB _id before returning
    visit.pop("_id", None)
    return {"message": "Site visit scheduled", "visit": visit}

@api_router.delete("/user/site-visits/{visit_id}")
async def cancel_site_visit(visit_id: str, user: dict = Depends(require_user)):
    await db.site_visits.update_one(
        {"visit_id": visit_id, "user_id": user["user_id"]},
        {"$set": {"status": "cancelled"}}
    )
    return {"message": "Site visit cancelled"}

# ==================== COMPARE ROUTES ====================

@api_router.post("/projects/compare")
async def compare_projects(request: Request):
    body = await request.json()
    project_ids = body.get("project_ids", [])
    
    if len(project_ids) < 2 or len(project_ids) > 4:
        raise HTTPException(status_code=400, detail="Select 2-4 projects to compare")
    
    projects = await db.projects.find(
        {"project_id": {"$in": project_ids}}, 
        {"_id": 0}
    ).to_list(4)
    
    return {"projects": projects}

# ==================== LEAD ROUTES ====================

@api_router.post("/leads")
async def create_lead(lead_data: LeadCreate):
    lead = Lead(**lead_data.model_dump()).model_dump()
    lead["created_at"] = lead["created_at"].isoformat()
    lead["updated_at"] = lead["updated_at"].isoformat()
    await db.leads.insert_one(lead)
    return {"message": "Lead captured", "lead_id": lead["lead_id"]}

# ==================== ADMIN PROJECT ROUTES ====================

@api_router.get("/admin/projects")
async def admin_get_projects(admin: dict = Depends(require_admin)):
    projects = await db.projects.find({}, {"_id": 0}).to_list(500)
    return {"projects": projects}

@api_router.post("/admin/projects")
async def admin_create_project(project_data: ProjectCreate, admin: dict = Depends(require_admin)):
    project = Project(**project_data.model_dump()).model_dump()
    project["created_at"] = project["created_at"].isoformat()
    project["updated_at"] = project["updated_at"].isoformat()
    await db.projects.insert_one(project)
    return {"message": "Project created", "project": project}

@api_router.put("/admin/projects/{project_id}")
async def admin_update_project(project_id: str, request: Request, admin: dict = Depends(require_admin)):
    body = await request.json()
    body["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    await db.projects.update_one(
        {"project_id": project_id},
        {"$set": body}
    )
    return {"message": "Project updated"}

@api_router.delete("/admin/projects/{project_id}")
async def admin_delete_project(project_id: str, admin: dict = Depends(require_admin)):
    await db.projects.update_one(
        {"project_id": project_id},
        {"$set": {"is_active": False}}
    )
    return {"message": "Project deleted"}

# ==================== ADMIN LEAD ROUTES ====================

@api_router.get("/admin/leads")
async def admin_get_leads(
    status: Optional[str] = None,
    source: Optional[str] = None,
    admin: dict = Depends(require_admin)
):
    query = {}
    if status:
        query["status"] = status
    if source:
        query["source"] = source
    
    leads = await db.leads.find(query, {"_id": 0}).sort("created_at", -1).to_list(500)
    return {"leads": leads}

@api_router.put("/admin/leads/{lead_id}")
async def admin_update_lead(lead_id: str, request: Request, admin: dict = Depends(require_admin)):
    body = await request.json()
    body["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    await db.leads.update_one(
        {"lead_id": lead_id},
        {"$set": body}
    )
    return {"message": "Lead updated"}

@api_router.post("/admin/leads/{lead_id}/notes")
async def admin_add_lead_note(lead_id: str, request: Request, admin: dict = Depends(require_admin)):
    body = await request.json()
    note = {
        "text": body.get("text"),
        "created_at": datetime.now(timezone.utc).isoformat(),
        "created_by": admin["name"]
    }
    
    await db.leads.update_one(
        {"lead_id": lead_id},
        {"$push": {"notes": note}}
    )
    return {"message": "Note added"}

# ==================== ADMIN ANALYTICS ====================

@api_router.get("/admin/analytics")
async def admin_get_analytics(admin: dict = Depends(require_admin)):
    total_projects = await db.projects.count_documents({"is_active": True})
    total_leads = await db.leads.count_documents({})
    new_leads = await db.leads.count_documents({"status": "new"})
    total_users = await db.users.count_documents({})
    total_visits = await db.site_visits.count_documents({})
    
    # Lead by source
    lead_sources = await db.leads.aggregate([
        {"$group": {"_id": "$source", "count": {"$sum": 1}}}
    ]).to_list(10)
    
    # Lead by status
    lead_statuses = await db.leads.aggregate([
        {"$group": {"_id": "$status", "count": {"$sum": 1}}}
    ]).to_list(10)
    
    # Popular projects (by shortlist count)
    popular = await db.shortlists.aggregate([
        {"$group": {"_id": "$project_id", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": 5}
    ]).to_list(5)
    
    return {
        "total_projects": total_projects,
        "total_leads": total_leads,
        "new_leads": new_leads,
        "total_users": total_users,
        "total_visits": total_visits,
        "lead_sources": lead_sources,
        "lead_statuses": lead_statuses,
        "popular_projects": popular
    }

# ==================== SEED DATA ====================

@api_router.post("/seed")
async def seed_database():
    """Seed the database with initial data"""
    
    # Check if already seeded
    existing = await db.projects.count_documents({})
    if existing > 0:
        return {"message": "Database already seeded", "projects": existing}
    
    # Create admin user
    import hashlib
    admin_password = hashlib.sha256("Propz@2026".encode()).hexdigest()
    admin = AdminUser(
        email="admin@propz.in",
        password_hash=admin_password,
        name="Propz Admin",
        role="admin"
    ).model_dump()
    admin["created_at"] = admin["created_at"].isoformat()
    await db.admin_users.insert_one(admin)
    
    # Bengaluru areas with coordinates
    areas = {
        "Whitefield": {"lat": 12.9698, "lng": 77.7500},
        "Sarjapur": {"lat": 12.8589, "lng": 77.7870},
        "Electronic City": {"lat": 12.8399, "lng": 77.6770},
        "Bellandur": {"lat": 12.9256, "lng": 77.6763},
        "Marathahalli": {"lat": 12.9591, "lng": 77.6974},
        "HSR Layout": {"lat": 12.9121, "lng": 77.6446},
        "Hebbal": {"lat": 13.0358, "lng": 77.5970},
        "Yelahanka": {"lat": 13.1007, "lng": 77.5963},
        "Devanahalli": {"lat": 13.2473, "lng": 77.7130},
        "Kanakapura Road": {"lat": 12.8688, "lng": 77.5622},
        "Bannerghatta Road": {"lat": 12.8800, "lng": 77.5970}
    }
    
    amenities_pool = [
        "Swimming Pool", "Gym", "Club House", "Children's Play Area", 
        "Jogging Track", "Tennis Court", "Badminton Court", "Yoga Room",
        "Party Hall", "Library", "Indoor Games", "Landscaped Gardens",
        "24/7 Security", "CCTV Surveillance", "Power Backup", "EV Charging",
        "Meditation Center", "Senior Citizen Area", "Amphitheatre", "Mini Theatre"
    ]
    
    developers = [
        "Prestige Group", "Brigade Group", "Sobha Limited", "Godrej Properties",
        "Puravankara", "Salarpuria Sattva", "Total Environment", "Embassy Group",
        "Mantri Developers", "Shriram Properties"
    ]
    
    images = [
        "https://images.unsplash.com/photo-1758193431393-0aead94a6a1b?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1758448617677-2f8bebc56d9e?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1771466883495-a65f9aedf39a?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1768144092684-c1a5dd6c7aad?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1757924461488-ef9ad0670978?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1601630164609-af849e05b776?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&h=600&fit=crop"
    ]
    
    projects_data = []
    
    # Create projects for each area
    project_templates = [
        {
            "type": "Apartment",
            "status": ["Ready to Move", "Under Construction", "Upcoming"],
            "configs": [["2 BHK", "3 BHK"], ["2 BHK", "3 BHK", "4 BHK"], ["3 BHK", "4 BHK"]],
            "price_range": [(85, 150), (120, 250), (180, 400)],
            "size_range": [(1100, 1800), (1400, 2500), (2000, 3500)]
        },
        {
            "type": "Villa",
            "status": ["Ready to Move", "Under Construction"],
            "configs": [["3 BHK Villa", "4 BHK Villa"], ["4 BHK Villa", "5 BHK Villa"]],
            "price_range": [(250, 450), (350, 800)],
            "size_range": [(2500, 4000), (3500, 6000)]
        },
        {
            "type": "Plot",
            "status": ["Ready", "Upcoming"],
            "configs": [["30x40 Plot", "40x60 Plot"], ["40x60 Plot", "50x80 Plot"]],
            "price_range": [(80, 150), (150, 300)],
            "size_range": [(1200, 2400), (2400, 4000)]
        }
    ]
    
    project_names = [
        "The Pinnacle", "Skyline Residences", "Eden Gardens", "Royal Heights",
        "Serene Valley", "Urban Oasis", "The Grand", "Park View",
        "Lake Vista", "Green Meadows", "Harmony Heights", "The Reserve",
        "Crown Towers", "Vista Grande", "The Enclave", "Palm Springs",
        "Emerald Bay", "Silver Oak", "The Crest", "Azure Heights"
    ]
    
    name_idx = 0
    for area_name, coords in areas.items():
        developer = random.choice(developers)
        template = random.choice(project_templates)
        status = random.choice(template["status"])
        config_idx = random.randint(0, len(template["configs"]) - 1)
        
        price_min, price_max = template["price_range"][min(config_idx, len(template["price_range"])-1)]
        size_min, size_max = template["size_range"][min(config_idx, len(template["size_range"])-1)]
        
        # Add some randomization
        price_min = price_min + random.randint(-10, 20)
        price_max = price_max + random.randint(-10, 30)
        
        project_name = f"{developer.split()[0]} {project_names[name_idx % len(project_names)]}"
        name_idx += 1
        
        nearby = [
            {"name": "Metro Station", "distance": f"{random.randint(1, 5)} km"},
            {"name": "Hospital", "distance": f"{random.randint(2, 8)} km"},
            {"name": "School", "distance": f"{random.randint(1, 4)} km"},
            {"name": "Mall", "distance": f"{random.randint(2, 6)} km"},
            {"name": "Airport", "distance": f"{random.randint(15, 45)} km"}
        ]
        
        project = Project(
            name=project_name,
            slug=project_name.lower().replace(" ", "-"),
            developer=developer,
            location=f"{area_name}, Bengaluru",
            area=area_name,
            property_type=template["type"],
            status=status,
            price_min=price_min,
            price_max=price_max,
            size_min=size_min,
            size_max=size_max,
            units_config=template["configs"][config_idx],
            total_units=random.randint(100, 500),
            available_units=random.randint(20, 150),
            possession_date="Dec 2025" if status == "Under Construction" else ("Mar 2026" if status == "Upcoming" else "Ready"),
            amenities=random.sample(amenities_pool, random.randint(10, 15)),
            highlights=[
                f"Premium {template['type'].lower()} in {area_name}",
                f"By {developer}",
                "RERA Approved",
                f"{random.randint(5, 15)} acres township",
                "Close to IT corridor"
            ],
            description=f"{project_name} is a premium {template['type'].lower()} project by {developer} located in the heart of {area_name}, Bengaluru. This meticulously planned development offers world-class amenities and excellent connectivity to major IT hubs, educational institutions, and healthcare facilities. Experience luxury living with thoughtfully designed spaces that maximize natural light and ventilation.",
            images=random.sample(images, 5),
            latitude=coords["lat"] + random.uniform(-0.02, 0.02),
            longitude=coords["lng"] + random.uniform(-0.02, 0.02),
            nearby_landmarks=nearby,
            is_featured=(name_idx <= 6)
        ).model_dump()
        project["created_at"] = project["created_at"].isoformat()
        project["updated_at"] = project["updated_at"].isoformat()
        
        projects_data.append(project)
        
        # Add one more project for popular areas
        if area_name in ["Whitefield", "Sarjapur", "HSR Layout", "Hebbal"]:
            developer2 = random.choice([d for d in developers if d != developer])
            template2 = random.choice(project_templates)
            
            project2_name = f"{developer2.split()[0]} {project_names[name_idx % len(project_names)]}"
            name_idx += 1
            
            project2 = Project(
                name=project2_name,
                slug=project2_name.lower().replace(" ", "-"),
                developer=developer2,
                location=f"{area_name}, Bengaluru",
                area=area_name,
                property_type=template2["type"],
                status=random.choice(template2["status"]),
                price_min=template2["price_range"][0][0] + random.randint(-5, 15),
                price_max=template2["price_range"][0][1] + random.randint(-5, 25),
                size_min=template2["size_range"][0][0],
                size_max=template2["size_range"][0][1],
                units_config=template2["configs"][0],
                total_units=random.randint(80, 400),
                available_units=random.randint(15, 100),
                possession_date="Jun 2025",
                amenities=random.sample(amenities_pool, random.randint(8, 12)),
                highlights=[
                    f"Modern {template2['type'].lower()} living",
                    f"Developed by {developer2}",
                    "Smart home features",
                    "Eco-friendly design"
                ],
                description=f"Discover {project2_name}, a stunning {template2['type'].lower()} project that redefines modern living in {area_name}. With state-of-the-art amenities and sustainable design, this project offers the perfect blend of comfort and convenience.",
                images=random.sample(images, 4),
                latitude=coords["lat"] + random.uniform(-0.03, 0.03),
                longitude=coords["lng"] + random.uniform(-0.03, 0.03),
                nearby_landmarks=nearby[:3],
                is_featured=False
            ).model_dump()
            project2["created_at"] = project2["created_at"].isoformat()
            project2["updated_at"] = project2["updated_at"].isoformat()
            
            projects_data.append(project2)
    
    await db.projects.insert_many(projects_data)
    
    return {"message": f"Database seeded with {len(projects_data)} projects and admin user"}

# ==================== HEALTH CHECK ====================

@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now(timezone.utc).isoformat()}

@api_router.get("/")
async def root():
    return {"message": "Propz Platform API", "version": "1.0.0"}

# Include the router
app.include_router(api_router)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
