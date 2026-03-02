import CircuitBreaker from 'opossum';
import OpenAI from 'openai';
import AiHealth from '../models/AiHealth';

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || 'sk-mock',
});

// The actual fragile call to the LLM
const callLLM = async (payload: any) => {
    // Retry logic (3 times)
    let attempts = 0;
    while (attempts < 3) {
        try {
            const response = await openai.chat.completions.create({
                model: 'gpt-3.5-turbo',
                messages: [
                    {
                        role: 'system',
                        content: `You are a priority classification engine for notifications.
Given the notification event, determine if it should be sent NOW, LATER, or NEVER.
Respond strictly in JSON format: {"classification": "NOW"|"LATER"|"NEVER", "confidence": 0.0-1.0, "reasoning": "brief explanation"}`
                    },
                    {
                        role: 'user',
                        content: JSON.stringify(payload)
                    }
                ],
                response_format: { type: 'json_object' }
            });

            const content = response.choices[0]?.message?.content;
            if (!content) throw new Error('Empty response from LLM');

            return JSON.parse(content);
        } catch (error) {
            attempts++;
            if (attempts >= 3) throw error;
            // Exponential backoff
            await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempts) * 500));
        }
    }
};

// Fallback logic when circuit is open
const fallbackClassification = async (payload: any) => {
    // Basic rule based
    const { priority_hint, message, event_type } = payload;
    const str = `${message} ${event_type}`.toLowerCase();

    let classification = 'LATER';
    let reasoning = 'Circuit open fallback: Default LATER';

    if (priority_hint === 'HIGH' || priority_hint === 'URGENT' || str.includes('crash') || str.includes('alert')) {
        classification = 'NOW';
        reasoning = 'Circuit open fallback: Upgraded due to high priority keywords';
    } else if (str.includes('spam') || str.includes('test')) {
        classification = 'NEVER';
        reasoning = 'Circuit open fallback: Identified as spam/test';
    }

    return {
        classification,
        confidence: 0.5,
        reasoning,
        fallback_used: true
    };
};

// Configure Circuit Breaker
// 5 failures within 2 minutes opens the circuit
const breakerOptions = {
    timeout: 10000,           // If LLM takes > 10s, trigger failure
    errorThresholdPercentage: 50,
    volumeThreshold: 5,       // Wait for 5 requests before evaluating %
    resetTimeout: 30000,      // Check if service is back after 30 seconds
    rollingCountTimeout: 120000 // 2 minute window
};

const aiCircuitBreaker = new CircuitBreaker(callLLM, breakerOptions);

aiCircuitBreaker.fallback(fallbackClassification);

// Update DB on state changes for the dashboard
const updateHealthState = async (state: 'CLOSED' | 'OPEN' | 'HALF_OPEN', status: 'ONLINE' | 'DEGRADED' | 'OFFLINE') => {
    try {
        const health = await AiHealth.findOne({ doc_id: 'singleton' });
        if (health) {
            health.circuit_state = state;
            health.status = status;
            if (state === 'OPEN') {
                health.last_failure_time = new Date();
                health.failure_count += 1;
            }
            await health.save();
        }
    } catch (err) {
        console.error('Failed to update AI Health state in DB:', err);
    }
};

aiCircuitBreaker.on('open', () => updateHealthState('OPEN', 'DEGRADED'));
aiCircuitBreaker.on('halfOpen', () => updateHealthState('HALF_OPEN', 'DEGRADED'));
aiCircuitBreaker.on('close', () => updateHealthState('CLOSED', 'ONLINE'));

export const classifyNotification = async (payload: any) => {
    // fire the breaker
    const result = await aiCircuitBreaker.fire(payload);
    return {
        ...result,
        fallback_used: result.fallback_used || false,
        model_used: result.fallback_used ? 'rule-fallback' : 'gpt-3.5-turbo'
    };
};
