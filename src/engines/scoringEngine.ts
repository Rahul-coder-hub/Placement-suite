import type { UnifiedStore } from './unifiedStore';

export const calculateUnifiedReadiness = (store: UnifiedStore): number => {
    let components = [
        { weight: 0.3, value: store.atsScore }, // Resume Quality
        { weight: 0.5, value: calculateAverageReadiness(store) }, // Interview Readiness
        { weight: 0.2, value: calculateEngagementScore(store) } // Platform Engagement
    ];

    const totalScore = components.reduce((acc, curr) => acc + (curr.value * curr.weight), 0);
    return Math.round(totalScore);
};

const calculateAverageReadiness = (store: UnifiedStore): number => {
    if (store.readiness.length === 0) return 0;
    const scores = store.readiness.map(r => r.finalScore);
    return scores.reduce((a, b) => a + b, 0) / scores.length;
};

const calculateEngagementScore = (store: UnifiedStore): number => {
    let score = 0;
    if (store.jobs.length > 0) score += 40;
    if (store.savedJobIds.length > 0) score += 30;
    if (store.readiness.length > 5) score += 30;
    else if (store.readiness.length > 0) score += 15;
    return score;
};
