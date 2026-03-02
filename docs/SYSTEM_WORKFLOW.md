# System Workflow

This document explains the step-by-step flow of an event through the Notification Prioritization Engine.

## 1. Ingestion Phase
1. An upstream service POSTs a notification event to `/api/v1/notifications/events`.
2. The backend generates a database record with status `PENDING`.
3. The API immediately responds with `HTTP 202 Accepted` and the generated `notification_id`.

## 2. Processing Pipeline (Asynchronous)
The event goes through the following stages asynchronously:

### A. Exact Deduplication
The system checks if a notification with the same `dedupe_key` exists within a specified time window. If yes, the event is marked as `NEVER` (duplicate).

### B. Near-Duplicate & Alert Fatigue Check
- Fuzzy matching (or threshold checks based on `user_id` and time window) evaluates if the user is receiving too many similar messages.
- If alert fatigue is detected, the priority is lowered or the event is deferred (`LATER`).

### C. Rule Engine Evaluation
- Active rules are fetched from the database.
- The event metadata is evaluated against the `condition_json` of each rule.
- If a rule matches, a `priority_boost` (or direct action) is applied.

### D. AI Classification
- Unless the event has already been strictly categorized by rules/dedupe, it is sent to the AI service.
- The AI Service requests an LLM (e.g., gpt-3.5-turbo) to classify the event as `NOW`, `LATER`, or `NEVER` with a confidence score.
- **Circuit Breaker:** If the AI call fails (e.g., timeout, rate limit), it retries 3 times with exponential backoff.
- If it fails 5 times within 2 minutes, the Circuit breaker OPENS.
- While the circuit is open, subsequent events skip the AI and use a **Rule-Based Fallback Scoring** script.

## 3. Storage & Auditing
- The final decision (`NOW`, `LATER`, `NEVER`) is saved to the `notifications` table.
- An append-only entry is added to `audit_logs` detailing the reasoning (e.g., "AI confidence > 0.8", "Rule matched: High Priority Server Alert").

## 4. Delivery / Scheduling
- **NOW:** Placed on an active delivery queue/webhook (conceptual for this assignment, visualised on frontend).
- **LATER:** Left in the database.
- **NEVER:** Dropped (Archived).

## 5. Background Scheduler
- Runs every 2 minutes.
- Scans the `notifications` table for `LATER` items where `expires_at` is approaching or the scheduled deferral time has passed.
- Re-evaluates them or promotes them to `NOW`.

## AI Prompt Template (Example)
```text
You are a priority classification engine for notifications.
Given the following notification event:
{
  "user_id": "{userId}",
  "event_type": "{eventType}",
  "message": "{message}",
  "priority_hint": "{priorityHint}",
  "metadata": {metadata}
}
Determine if this notification should be sent NOW, LATER, or NEVER.
Respond strictly in JSON format: {"classification": "NOW|LATER|NEVER", "confidence": 0.0-1.0, "reasoning": "brief explanation"}
```
