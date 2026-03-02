package com.notificationengine.controller;

import com.notificationengine.model.Notification;
import com.notificationengine.repository.AuditLogRepository;
import com.notificationengine.repository.NotificationRepository;
import com.notificationengine.service.AiHealthService;
import com.notificationengine.service.ProcessingPipelineService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/notifications")
public class NotificationController {

    private final ProcessingPipelineService pipeline;
    private final NotificationRepository notificationRepo;
    private final AuditLogRepository auditLogRepo;
    private final AiHealthService healthService;

    public NotificationController(ProcessingPipelineService pipeline, NotificationRepository notificationRepo,
            AuditLogRepository auditLogRepo, AiHealthService healthService) {
        this.pipeline = pipeline;
        this.notificationRepo = notificationRepo;
        this.auditLogRepo = auditLogRepo;
        this.healthService = healthService;
    }

    @PostMapping("/events")
    public ResponseEntity<Map<String, Object>> ingestEvent(@RequestBody Map<String, Object> payload) {
        Notification notif = new Notification();
        notif.setUserId((String) payload.get("user_id"));
        notif.setEventType((String) payload.get("event_type"));
        notif.setMessage((String) payload.get("message"));
        notif.setSource((String) payload.get("source"));
        notif.setPriorityHint((String) payload.get("priority_hint"));
        notif.setChannel((String) payload.get("channel"));
        notif.setDedupeKey((String) payload.get("dedupe_key"));
        notif.setMetadata((Map<String, Object>) payload.get("metadata"));

        notificationRepo.save(notif);

        // Async dispatch
        pipeline.processEventAsync(notif, payload);

        Map<String, Object> res = new HashMap<>();
        res.put("message", "Event accepted for asynchronous processing");
        res.put("notification_id", notif.getId());

        return ResponseEntity.accepted().body(res);
    }

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("total_events", notificationRepo.count());
        stats.put("now_count", notificationRepo.countByStatus("NOW"));
        stats.put("later_count", notificationRepo.countByStatus("LATER"));
        stats.put("never_count", notificationRepo.countByStatus("NEVER"));
        stats.put("failed_count", notificationRepo.countByStatus("FAILED"));
        stats.put("ai_health", healthService.getHealth());
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/audit")
    public ResponseEntity<?> getAuditLogs() {
        return ResponseEntity.ok(auditLogRepo.findTop100ByOrderByTimestampDesc());
    }

    @GetMapping("/queue")
    public ResponseEntity<?> getQueue() {
        return ResponseEntity.ok(notificationRepo.findTop50ByStatusOrderByCreatedAtDesc("LATER"));
    }
}
