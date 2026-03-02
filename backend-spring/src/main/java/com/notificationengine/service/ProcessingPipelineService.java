package com.notificationengine.service;

import com.notificationengine.model.AuditLog;
import com.notificationengine.model.Notification;
import com.notificationengine.repository.AuditLogRepository;
import com.notificationengine.repository.NotificationRepository;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.Map;

@Service
public class ProcessingPipelineService {

    private final RuleEngineService ruleService;
    private final AiService aiService;
    private final NotificationRepository notificationRepo;
    private final AuditLogRepository auditLogRepo;

    public ProcessingPipelineService(RuleEngineService ruleService, AiService aiService,
            NotificationRepository notificationRepo, AuditLogRepository auditLogRepo) {
        this.ruleService = ruleService;
        this.aiService = aiService;
        this.notificationRepo = notificationRepo;
        this.auditLogRepo = auditLogRepo;
    }

    @Async
    public void processEventAsync(Notification notif, Map<String, Object> payload) {
        try {
            // A. Dedupe
            if (ruleService.checkExactDedupe(payload.get("dedupe_key").toString())) {
                updateDecision(notif, "NEVER", "Exact Deduplication match", false, false, null);
                return;
            }

            // B. Alert Fatigue
            if (ruleService.checkAlertFatigue(notif.getUserId())) {
                updateDecision(notif, "LATER", "Alert Fatigue limit reached (threshold > 5/hr)", false, false, null);
                return;
            }

            // C. Rule Engine
            Map<String, String> ruleMatch = ruleService.evaluateRules(payload);
            if (ruleMatch != null) {
                updateDecision(notif, ruleMatch.get("decision"), "Matched configured system rule", false, false,
                        ruleMatch.get("rule_triggered"));
                return;
            }

            // D. AI Classification
            Map<String, Object> aiResult = aiService.classifyNotification(payload);
            notif.setAiProcessed(true);
            notif.setAiConfidence(((Number) aiResult.get("confidence")).doubleValue());
            notif.setAiModelUsed((String) aiResult.get("model_used"));

            boolean fallbackUsed = (Boolean) aiResult.get("fallback_used");
            updateDecision(notif, (String) aiResult.get("classification"), (String) aiResult.get("reasoning"),
                    !fallbackUsed, fallbackUsed, null);

        } catch (Exception e) {
            e.printStackTrace();
            notif.setStatus("FAILED");
            notificationRepo.save(notif);
        }
    }

    public void updateDecision(Notification notif, String decision, String reason, boolean aiUsed, boolean fallbackUsed,
            String ruleTriggered) {
        notif.setStatus(decision);
        if ("LATER".equals(decision)) {
            notif.setExpiresAt(LocalDateTime.now().plusHours(24));
        }
        notificationRepo.save(notif);

        AuditLog log = new AuditLog();
        log.setNotificationId(notif.getId().toString());
        log.setDecision(decision);
        log.setReason(reason);
        log.setRuleTriggered(ruleTriggered);
        log.setAiUsed(aiUsed);
        log.setFallbackUsed(fallbackUsed);
        auditLogRepo.save(log);
    }
}
