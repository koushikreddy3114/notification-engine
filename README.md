# Notification Prioritization Engine

This repository contains a production-grade Notification Prioritization Engine, designed to intelligently classify incoming notifications into `NOW`, `LATER`, and `NEVER` queues. 

It includes two identical backends (MERN and Spring Boot) and a shared Next.js frontend to demonstrate language-agnostic architectural patterns.

## Features

- **Multi-Backend Architecture:** Choose between a MERN (Node.js/Express/MongoDB) or Spring Boot (Java 17/Spring/PostgreSQL) backend.
- **Smart AI Classification:** Asynchronous classification of events using OpenAI.
- **Circuit Breaker & Fallback:** Built-in resilience with circuit breakers (Opossum/Resilience4j) that fallback to rule-based scoring if the AI service degrades.
- **Dynamic Rule Engine:** Configurable, database-driven rules to boost notification priority.
- **Deduplication:** Prevents duplicate notifications using exact and fuzzy matching.
- **Background Scheduler:** Processes deferred (`LATER`) notifications at scheduled intervals.
- **Comprehensive Audit Logging:** Append-only logs for every routing decision.
- **Mobile-First Dashboard:** Real-time metrics, queue management, and live event simulation.

## System Requirements
- Node.js (v18+)
- Java (17+)
- MongoDB
- PostgreSQL
- Docker

## Quick Start

### 1. Environment Variables
Copy `.env.example` to `.env` in both backend directories and the frontend directory.
Provide your `OPENAI_API_KEY`.

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 3. Backend Setup (Choose One)

**Node.js (MERN) Backend:**
```bash
cd backend-node
npm install
npm run dev
```

**Spring Boot Backend:**
```bash
cd backend-spring
./mvnw spring-boot:run
```

## Documentation
- [Architecture Decisions](docs/ARCHITECTURE_DECISIONS.md)
- [System Workflow](docs/SYSTEM_WORKFLOW.md)
- [Implementation Plan](docs/PLAN_OF_ACTION.md)
- [Deployment Guide](docs/DEPLOYMENT.md)
