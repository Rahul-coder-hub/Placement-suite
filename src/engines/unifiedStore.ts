import type { Job, Preferences, JobStatus } from '../jobsData';

export type { Job, Preferences, JobStatus };

export interface ReadinessEntry {
    id: string;
    createdAt: string;
    updatedAt: string;
    company: string;
    role: string;
    jd: string;
    extractedSkills: Record<string, string[]>;
    roundMapping: Array<{
        roundTitle: string;
        whyItMatters: string;
        focusAreas: string[];
    }>;
    plan7Days: Array<{
        day: string;
        focus: string;
        tasks: string[];
    }>;
    questions: string[];
    baseScore: number;
    finalScore: number;
    skillConfidenceMap: Record<string, 'know' | 'practice'>;
    companyIntel: {
        industry: string;
        size: string;
        hiringFocus: string;
        isEnterprise: boolean;
    };
}

export interface ResumeData {
    personalInfo: {
        name: string;
        email: string;
        phone: string;
        location: string;
    };
    summary: string;
    experience: Array<{
        company: string;
        role: string;
        duration: string;
        description: string;
    }>;
    projects: Array<{
        title: string;
        techStack: string[];
        liveUrl?: string;
        githubUrl?: string;
        description: string;
    }>;
    skills: {
        technical: string[];
        soft: string[];
        tools: string[];
    };
    education: Array<{
        school: string;
        degree: string;
        year: string;
    }>;
    links: {
        github: string;
        linkedin: string;
    };
}

export interface UnifiedStore {
    jobs: Job[];
    savedJobIds: string[];
    preferences: Preferences | null;
    readiness: ReadinessEntry[];
    resume: ResumeData;
    atsScore: number;
}

export const STORAGE_KEYS = {
    JOBS: 'suite_jobs',
    SAVED_IDS: 'suite_saved_ids',
    PREFERENCES: 'suite_prefs',
    READINESS: 'suite_readiness',
    RESUME: 'suite_resume',
    ATS_SCORE: 'suite_ats_score'
};
