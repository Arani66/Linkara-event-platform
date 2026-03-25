

# Linkara — Smart Sponsorship and Events Platform

**Linkara** is a modern, agentic AI-powered platform for managing sponsorships, events, and community engagement. Built with a PERN stack (Postgres, Express, React, Node) and advanced Python AI agents, Linkara streamlines the process for sponsors, community admins, and event organizers.

> **Note:** This project is not open source. All features are available via the deployed application links below. 


## 🌐 Live Links

- **Marketing Page:** [https://www.linkara.lk](https://www.linkara.lk)
- **App:** [https://sdgp-eight.vercel.app](https://sdgp-eight.vercel.app)


> **Team Project:** Linkara was built collaboratively by a team of full-stack developers. The section below highlights the specific features, database schemas, and UI components that I personally engineered end-to-end.

## My Key Contributions & Full-Stack Ownership

### 1. UI/UX & Media Management
* **Figma to Code:** Translated collaborative Figma wireframes into pixel-perfect, responsive React components using Tailwind CSS.
* **Cloudinary Integration:** Engineered the end-to-end file upload pipeline to securely process, optimize, and serve images and PDFs for events and proposals.

### 2. Sponsorship Management System (End-to-End CRUD)
* **Database & APIs:** Designed PostgreSQL schemas for sponsorship proposals and built the corresponding Node.js/Express REST APIs.
* **Community Portal:** Developed full CRUD forms and logic for Community Admins to post and manage sponsorship opportunities.
* **Sponsor Dashboard:** Architected the discovery portal, featuring dynamic category filtering for sponsors to easily sort through events.
* **Interactive UI:** Built responsive proposal cards and detailed modals to display budgets, dates, and event reach without page reloads.

### 3. User & Community Feed Integration
* **User Hub:** Built the primary interface allowing volunteers to toggle between "My Communities" and AI-driven "Suggested Communities."
* **Feed Synchronization:** Engineered the dynamic routing logic that instantly syncs admin-created posts with the volunteer's live feed.

---

## 🖥️ Tech Stack

**Frontend:** React, Vite, TypeScript, Tailwind CSS (deployed on Vercel)

**Backend:** Node.js, Express, TypeScript (deployed on Render)

**AI Backend:** Python, FastAPI, Google Gemini, LLMs

**Database:** PostgreSQL (Supabase or Docker)

**DevOps/Hosting:** Docker, Vercel (Frontend), Render (Backend), Supabase (Cloud DB)

---

- **Agentic AI**: Linkara features a modular AI backend with specialist agents for event discovery (Explorer Agent) and automated meeting scheduling (Booker Agent). These agents use LLMs and vector search to provide smart, context-aware assistance.
- **Admin Dashboard**: Powerful admin interface for approving sponsors and community admins, with real-time status updates and secure JWT-based authentication.
- **Sponsor & Community Workflows**: Seamless signup, approval, and onboarding for sponsors and community admins, including proof/documentation upload and review.
- **Event Discovery**: Sponsors can search, filter, and get personalized recommendations for sponsorship opportunities using natural language queries.
- **Automated Meeting Scheduling**: AI-powered booking agent coordinates availability, proposes slots, and books meetings between sponsors and community admins, with notifications and calendar integration.
- **Modern UI/UX**: Clean, responsive React frontend with intuitive flows for all user types.
- **Secure & Scalable**: JWT authentication, role-based access, and robust database schema for production use.
- **Docker & Cloud Ready**: Easy deployment with Docker and support for cloud Postgres (Supabase) or local development.

## 🤖 Agentic AI Features

- **Explorer Agent**: Uses LLMs and Google Gemini to help sponsors discover, filter, and analyze event listings, proposals, and direct invites. Handles semantic search, budget queries, and personalized recommendations.
- **Booker Agent**: Automates the entire meeting scheduling process, from availability setup to slot suggestions, booking confirmation, and notifications. Handles natural language commands and maintains booking context.
- **Root Agent**: Coordinates between Explorer and Booker agents, routing user queries to the right specialist based on intent.

## 🛠️ Core Features

- **Admin Dashboard**: Approve/reject sponsor and community admin requests, view documentation, and manage users.
- **Sponsor Portal**: Search and apply for sponsorships, view personalized event recommendations, manage proposals, and book meetings.
- **Community Admin Portal**: Post events, manage sponsorship listings, set up meeting availability, and respond to sponsor requests.
- **Authentication**: Secure signup/signin with JWT, role-based routing, and approval workflows.
- **Notifications**: Automated notifications for meeting bookings, approvals, and important actions.
- **Database Schema**: Robust Postgres schema for users, roles, approval requests, sponsorship listings, meetings, notifications, and more.
- **API**: RESTful backend (Node/Express) and AI backend (FastAPI/Python) with clear separation of concerns.

## 📦 Repository Structure

- `backend/` — Node.js + Express + TypeScript API (auth, admin, events, sponsorships)
- `frontend/` — Vite + React + TypeScript app (UI for all user roles)
- `ai-backend/` — Python FastAPI app with modular AI agents (Explorer, Booker, Root)
- `database/` — Postgres schema, migrations, and seed scripts
- `docker-compose.yml` — Docker setup for local Postgres
- `ADMIN_SETUP.md` / `ADMIN_SUMMARY.md` — Admin dashboard documentation








