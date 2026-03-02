package com.notificationengine.service;

import com.notificationengine.model.AiHealth;
import com.notificationengine.repository.AiHealthRepository;
import org.springframework.stereotype.Service;
import jakarta.annotation.PostConstruct;
import java.time.LocalDateTime;

@Service
public class AiHealthService {

    private final AiHealthRepository repository;

    public AiHealthService(AiHealthRepository repository) {
        this.repository = repository;
    }

    @PostConstruct
    public void init() {
        if (!repository.existsById("singleton")) {
            repository.save(new AiHealth());
        }
    }

    public void updateHealthState(String circuitState, String status, boolean isFailure) {
        AiHealth health = repository.findById("singleton").orElse(new AiHealth());
        health.setCircuitState(circuitState);
        health.setStatus(status);
        if (isFailure) {
            health.setFailureCount(health.getFailureCount() + 1);
            health.setLastFailureTime(LocalDateTime.now());
        }
        repository.save(health);
    }

    public AiHealth getHealth() {
        return repository.findById("singleton").orElse(new AiHealth());
    }
}
