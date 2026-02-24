# Propz Platform - Product Requirements Document

## Overview
Propz Platform is a production-ready real estate web application focused on Bengaluru property discovery, lead capture, and site-visit management.

## Original Problem Statement
Build a complete full-stack real estate platform with:
- Property browsing and search
- Lead capture via WhatsApp
- User authentication (Phone OTP + Google OAuth)
- Shortlist, Compare, and Site Visit features
- Admin CRM panel for lead management

## Architecture

### Tech Stack
- **Frontend**: React 19 + Tailwind CSS + Shadcn/UI + Framer Motion
- **Backend**: FastAPI (Python)
- **Database**: MongoDB
- **Authentication**: Twilio SMS OTP + Emergent Google Auth

### Design System
- Primary Color: #6E0901 (Deep Maroon)
- Background: #F5F5DC (Warm Beige)
- Typography: Playfair Display (Headings) + Manrope (Body)
- Cards: 24px rounded corners, soft shadows, hover effects

## User Personas

### Home Buyers
- Browse properties without login
- Search by location, type, price
- View detailed project pages
- Request brochure via WhatsApp (no login required)

### Registered Users
- Shortlist favorite properties
- Compare 2-4 projects side by side
- Schedule site visits with route planning
- Receive recommendations

### Admins
- Manage property listings (CRUD)
- Track leads from WhatsApp, site visits, forms
- Update lead status and add notes
- View analytics dashboard

## Core Requirements (Static)

### Public Features (No Login)
- [x] Browse all listings with filters
- [x] View project detail pages
- [x] Request brochure via WhatsApp
- [x] Search by location, developer, type

### Gated Features (Login Required)
- [x] Shortlist properties
- [x] Compare projects (2-4)
- [x] Book site visits
- [x] View profile

### Admin CRM
- [x] Project management
- [x] Lead tracking with status
- [x] Notes system
- [x] Analytics dashboard

## What's Been Implemented (Jan 2026)

### Backend APIs
- Authentication (OTP, Google OAuth, JWT)
- Projects CRUD with search/filters
- Shortlist management
- Site visit booking with route optimization
- Leads CRM
- Admin analytics

### Frontend Pages
- HomePage with hero, featured projects, locations
- ListingsPage with filters and search
- ProjectDetailPage replicating luxury real estate feel
- ShortlistPage, ComparePage, SiteVisitPage
- ProfilePage
- Admin: Login, Dashboard, Projects, Leads

### Seed Data
- 15 properties across 11 Bengaluru locations
- Admin user: admin@propz.in / Propz@2026

## Prioritized Backlog

### P0 (MVP Complete)
- [x] Core browsing experience
- [x] Lead capture via WhatsApp
- [x] User authentication
- [x] Admin CRM

### P1 (Next Phase)
- [ ] Google Maps integration with API key
- [ ] Twilio SMS integration with real credentials
- [ ] Email notifications for leads
- [ ] Image upload for projects

### P2 (Future)
- [ ] User preferences and recommendations
- [ ] SEO meta tags per project
- [ ] Advanced analytics (charts)
- [ ] Agent assignment system

## Next Tasks
1. Configure Twilio for production SMS OTP
2. Add Google Maps API key for real map display
3. Implement email notifications for new leads
4. Add project image upload in admin panel
5. SEO optimization with dynamic meta tags
