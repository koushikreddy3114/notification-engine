# Architecture Decisions

## 1. Asynchronous Pipelining
**Decision:** The ingress API simply stores the event and returns `202 Accepted`. Processing happens asynchronously.
**Reason:** Guarantee low-latency responses for upstream services and ensure that heavy operations (like LLM API calls) do not consume API threads or cause timeouts. Fail-safe design dictates we "Never drop events."

## 2. Circuit Breaker for AI
**Decision:** Introduce a stateful Circuit Breaker for LLM API calls (using `opossum`/`Resilience4j`).
**Reason:** Third-party APIs are prone to rate limits or outages. Repeatedly hitting a failing API wastes resources and delays processing. A Circuit Breaker allows the system to fail-fast and immediately engage the degraded (rule-based) mode while the external service recovers.

## 3. Dynamic Rule Engine
**Decision:** Store rules in a relational/document database rather than hardcoding.
**Reason:** Operators need to react to new system behaviors (e.g., an emergent bug causing alert storms) without re-deploying the application.

## 4. Shared Next.js Frontend
**Decision:** A single Next.js application that can be pointed (via `NEXT_PUBLIC_API_URL`) to either the MERN or Spring Boot backend.
**Reason:** Ensures API contract parity. Highlights the microservice standard: frontends shouldn't care what language the backend is written in, provided the REST contract is honored.

## 5. Append-Only Audit Logs
**Decision:** Every mutation to a notification's priority state generates a new row in a separate `audit_logs` table.
**Reason:** Compliance, traceability, and debugging alert logic. Operators can query exactly *why* a notification was marked `NEVER`.
