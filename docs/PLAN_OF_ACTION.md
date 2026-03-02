# Plan of Action

## Phase 1: Foundation
- Define OpenAPI/Swagger models for the event schema.
- Initialize database schemas in PostgreSQL (Spring) and MongoDB (Node).
- Scaffold identical API routes in both backends.

## Phase 2: Core Processing Logic
- Implement the exact deduplication logic using the `dedupe_key`.
- Implement a basic threshold-based rate limiter for alert fatigue.
- Develop the dynamic rule engine executor that evaluates JSON conditions.

## Phase 3: AI & Resilience
- Integrate the OpenAI API client.
- Wrap the AI client in a Circuit Breaker using `opossum` (Node) and `Resilience4j` (Spring).
- Implement exponential backoff retry.
- Build the fallback rule-based classification function when the circuit is open.

## Phase 4: Schedulers & Workers
- Implement the background worker for executing the asynchronous AI classification.
- Implement the 2-minute cron job to promote `LATER` tasks.

## Phase 5: Frontend Dashboard
- Build standard Next.js layouts.
- Implement the Event Simulator with mock payloads.
- Build the live reacting dashboard measuring `NOW`/`LATER`/`NEVER` queues.
- Expose the Rule Manager to CRUD rows in the DB.

## Phase 6: Final Hardening
- Implement health check `/health` endpoints accurately reflecting AI/DB circuit states.
- Author Dockerfiles.
- Produce final unified deployed configurations.
