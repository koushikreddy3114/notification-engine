package com.notificationengine.scheduler;

import com.notificationengine.model.Notification;
import com.notificationengine.repository.NotificationRepository;
import com.notificationengine.service.ProcessingPipelineService;
import com.notificationengine.service.RuleEngineService;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Component
public class QueueScheduler {

    private final NotificationRepository notificationRepository;
    private final RuleEngineService ruleService;
    private final ProcessingPipelineService pipelineService;

    public QueueScheduler(NotificationRepository notificationRepository, RuleEngineService ruleService,
            ProcessingPipelineService pipelineService) {
        this.notificationRepository = notificationRepository;
        this.ruleService = ruleService;
        this.pipelineService = pipelineService;
    }

    // Run every 2 minutes
    @Scheduled(fixedRate = 120000)
    public void processLaterQueue() {
        System.out.println("[Scheduler] Running LATER queue processor...");

        List<Notification> pending = notificationRepository.findByStatus("LATER");

        for (Notification notif : pending) {
            if (notif.getExpiresAt() != null && notif.getExpiresAt().isBefore(LocalDateTime.now())) {
                pipelineService.updateDecision(notif, "NEVER", "Scheduler: Item expired in LATER queue.", false, false,
                        null);
                continue;
            }

            // Convert entity to payload shape to re-evaluate rules
            Map<String, Object> payload = new java.util.HashMap<>();
            payload.put("metadata", notif.getMetadata());
            payload.put("event_type", notif.getEventType());
            payload.put("priority_hint", notif.getPriorityHint());

            Map<String, String> ruleMatch = ruleService.evaluateRules(payload);
            if (ruleMatch != null && !"LATER".equals(ruleMatch.get("decision"))) {
                pipelineService.updateDecision(notif, ruleMatch.get("decision"),
                        "Scheduler: Re-evaluated and matched rule during background sweep",
                        false, false, ruleMatch.get("rule_triggered"));
            }
        }
    }
}
