package com.notificationengine.controller;

import com.notificationengine.model.AiHealth;
import com.notificationengine.service.AiHealthService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import javax.sql.DataSource;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/health")
public class HealthController {

    private final AiHealthService aiHealthService;
    private final DataSource dataSource;

    public HealthController(AiHealthService aiHealthService, DataSource dataSource) {
        this.aiHealthService = aiHealthService;
        this.dataSource = dataSource;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> checkHealth() {
        AiHealth health = aiHealthService.getHealth();
        String dbState = "DOWN";
        try {
            if (dataSource.getConnection().isValid(1000)) {
                dbState = "UP";
            }
        } catch (Exception ignored) {
        }

        Map<String, Object> resp = new HashMap<>();
        resp.put("status", "UP".equals(dbState) && !"OFFLINE".equals(health.getStatus()) ? "UP" : "DEGRADED");
        resp.put("database", dbState);
        resp.put("ai_service", health.getStatus());
        resp.put("ai_circuit_state", health.getCircuitState());
        resp.put("ai_failures", health.getFailureCount());

        return ResponseEntity.ok(resp);
    }
}
