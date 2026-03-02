export type NotificationStatus = 'PENDING' | 'NOW' | 'LATER' | 'NEVER' | 'FAILED';

export interface NotificationEventPayload {
  user_id: string;
  event_type: string;
  message: string;
  source: string;
  priority_hint: string;
  channel: string;
  metadata: Record<string, any>;
  dedupe_key: string;
  expires_at?: string;
}

export interface Rule {
  id?: string;
  _id?: string;
  name: string;
  condition_json: Record<string, any>;
  action: string;
  priority_boost: number;
  active: boolean;
}

export interface AuditLog {
  id: string;
  _id?: string;
  notification_id: string;
  decision: string;
  reason: string;
  rule_triggered?: string;
  ai_used: boolean;
  fallback_used: boolean;
  timestamp: string;
}

export interface DashboardStats {
  total_events: number;
  now_count: number;
  later_count: number;
  never_count: number;
  failed_count: number;
  ai_health: {
    status: 'ONLINE' | 'DEGRADED' | 'OFFLINE';
    circuit_state: 'CLOSED' | 'OPEN' | 'HALF_OPEN';
    failure_count: number;
    last_failure_time?: string;
  };
}

export interface QueueItem {
  id: string;
  _id?: string;
  user_id: string;
  event_type: string;
  message: string;
  status: string;
  created_at: string;
  updated_at: string;
  expires_at?: string;
}
