# Deployment Guide

The Notification Engine is structured to be deployed on modern cloud platforms.

## General Prerequisites
- Ensure all environment variables (especially `OPENAI_API_KEY`, and database connection URIs) are securely added to your platform's secret manager.

## Database
- **MERN:** Spin up a MongoDB cluster on MongoDB Atlas. Get the connection string.
- **Spring Boot:** Provision a PostgreSQL instance (e.g., via Supabase, Render, or AWS RDS).

## Frontend (Vercel)
1. Import the `frontend/` directory into Vercel.
2. Select Next.js as the framework.
3. Set `NEXT_PUBLIC_API_URL` to point to your live backend domain.
4. Deploy.

## Backend - Node.js (Railway / Render)
1. Connect your repository.
2. Set the root directory to `backend-node/`.
3. Build Command: `npm install`
4. Start Command: `npm start` (ensure your `package.json` maps `start` to `node server.js` or equivalent).
5. Add `MONGO_URI` and `OPENAI_API_KEY` to secrets.

## Backend - Spring Boot (Railway / Render)
Using Docker:
1. Connect your repository.
2. Ensure the platform uses the provided `Dockerfile` located in `backend-spring/`.
3. Set environment variables: `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`, `OPENAI_API_KEY`.

Alternatively, use Maven to build a JAR:
```bash
./mvnw clean package -DskipTests
java -jar target/notification-engine-0.0.1-SNAPSHOT.jar
```
