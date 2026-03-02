package com.notificationengine.service;

import com.notificationengine.model.Rule;
import com.notificationengine.repository.NotificationRepository;
import com.notificationengine.repository.RuleRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class RuleEngineService {

    private final RuleRepository ruleRepository;
    private final NotificationRepository notificationRepository;

    public RuleEngineService(RuleRepository ruleRepository, NotificationRepository notificationRepository) {
        this.ruleRepository = ruleRepository;
        this.notificationRepository = notificationRepository;
    }

    public boolean checkExactDedupe(String dedupeKey) {
        return notificationRepository.existsByDedupeKeyAndCreatedAtAfter(dedupeKey, LocalDateTime.now().minusDays(1));
    }

    public boolean checkAlertFatigue(String userId) {
        int count = notificationRepository.countByUserIdAndCreatedAtAfter(userId, LocalDateTime.now().minusHours(1));
        return count > 5;
    }

    public Map<String, String> evaluateRules(Map<String, Object> payload) {
        List<Rule> activeRules = ruleRepository.findByActiveTrueOrderByPriorityBoostDesc();
        Map<String, Object> metadata = (Map<String, Object>) payload.getOrDefault("metadata", new HashMap<>());

        for (Rule rule : activeRules) {
            Map<String, Object> condition = rule.getConditionJson();
            boolean matches = true;

            for (Map.Entry<String, Object> entry : condition.entrySet()) {
                Object payloadVal = payload.get(entry.getKey());
                Object metaVal = metadata.get(entry.getKey());

                if (!entry.getValue().equals(payloadVal) && !entry.getValue().equals(metaVal)) {
                    matches = false;
                    break;
                }
            }

            if (matches) {
                Map<String, String> result = new HashMap<>();
                result.put("rule_triggered", rule.getName());

                if ("FORCE_NOW".equals(rule.getAction())) {
                    result.put("decision", "NOW");
                    return result;
                }
                if ("FORCE_NEVER".equals(rule.getAction())) {
                    result.put("decision", "NEVER");
                    return result;
                }
                if ("PRIORITY_BOOST".equals(rule.getAction()) && rule.getPriorityBoost() > 50) {
                    result.put("decision", "NOW");
                    return result;
                }
            }
        }

        return null;
    }
}
