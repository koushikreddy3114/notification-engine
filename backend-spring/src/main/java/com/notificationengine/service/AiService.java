package com.notificationengine.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.github.resilience4j.retry.annotation.Retry;
import java.util.Map;
import java.util.HashMap;

@Service
public class AiService {

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    private final AiHealthService healthService;

    @Value("${openai.api.key}")
    private String openAiApiKey;

    @Value("${openai.api.url}")
    private String openAiUrl;

    public AiService(RestTemplate restTemplate, ObjectMapper objectMapper, AiHealthService healthService) {
        this.restTemplate = restTemplate;
        this.objectMapper = objectMapper;
        this.healthService = healthService;
    }

    @Retry(name = "aiService")
    @CircuitBreaker(name = "aiService", fallbackMethod = "fallbackClassification")
    public Map<String, Object> classifyNotification(Map<String, Object> payload) throws Exception {
        // Normally CircuitBreaker events listen to transitions, but here we explicitly
        // mark it healthy if it succeeds after failing
        healthService.updateHealthState("CLOSED", "ONLINE", false);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(openAiApiKey);

        Map<String, Object> systemMessage = new HashMap<>();
        systemMessage.put("role", "system");
        systemMessage.put("content", "You are a priority classification engine for notifications.\n" +
                "Given the notification event, determine if it should be sent NOW, LATER, or NEVER.\n" +
                "Respond strictly in JSON format: {\"classification\": \"NOW\"|\"LATER\"|\"NEVER\", \"confidence\": 0.0-1.0, \"reasoning\": \"brief explanation\"}");

        Map<String, Object> userMessage = new HashMap<>();
        userMessage.put("role", "user");
        userMessage.put("content", objectMapper.writeValueAsString(payload));

        Map<String, Object> body = new HashMap<>();
        body.put("model", "gpt-3.5-turbo");
        body.put("messages", new Object[] { systemMessage, userMessage });

        Map<String, String> responseFormat = new HashMap<>();
        responseFormat.put("type", "json_object");
        body.put("response_format", responseFormat);

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);

        ResponseEntity<String> response = restTemplate.postForEntity(openAiUrl, request, String.class);

        Map<String, Object> jsonResponse = objectMapper.readValue(response.getBody(), Map.class);
        var choices = (java.util.List<Map<String, Object>>) jsonResponse.get("choices");
        var message = (Map<String, Object>) choices.get(0).get("message");
        String content = (String) message.get("content");

        Map<String, Object> result = objectMapper.readValue(content, Map.class);
        result.put("fallback_used", false);
        result.put("model_used", "gpt-3.5-turbo");
        return result;
    }

    public Map<String, Object> fallbackClassification(Map<String, Object> payload, Throwable t) {
        healthService.updateHealthState("OPEN", "DEGRADED", true);

        String priorityHint = (String) payload.getOrDefault("priority_hint", "");
        String message = (String) payload.getOrDefault("message", "");
        String eventType = (String) payload.getOrDefault("event_type", "");
        String str = (message + " " + eventType).toLowerCase();

        String classification = "LATER";
        String reasoning = "Circuit open fallback: Default LATER";

        if ("HIGH".equals(priorityHint) || "URGENT".equals(priorityHint) || str.contains("crash")
                || str.contains("alert")) {
            classification = "NOW";
            reasoning = "Circuit open fallback: Upgraded due to high priority keywords";
        } else if (str.contains("spam") || str.contains("test")) {
            classification = "NEVER";
            reasoning = "Circuit open fallback: Identified as spam/test";
        }

        Map<String, Object> result = new HashMap<>();
        result.put("classification", classification);
        result.put("confidence", 0.5);
        result.put("reasoning", reasoning);
        result.put("fallback_used", true);
        result.put("model_used", "rule-fallback");

        return result;
    }
}
