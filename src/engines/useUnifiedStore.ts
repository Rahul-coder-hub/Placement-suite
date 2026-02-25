import { useState, useEffect } from 'react';
import type { Job, Preferences, ReadinessEntry, ResumeData, UnifiedStore } from './unifiedStore';
import { STORAGE_KEYS } from './unifiedStore';

const DEFAULT_RESUME: ResumeData = {
    personalInfo: { name: '', email: '', phone: '', location: '' },
    summary: '',
    experience: [],
    projects: [],
    skills: { technical: [], soft: [], tools: [] },
    education: [],
    links: { github: '', linkedin: '' }
};

export const useUnifiedStore = () => {
    const [jobs, setJobs] = useState<Job[]>([]);
    const [savedJobIds, setSavedJobIds] = useState<string[]>([]);
    const [prefs, setPrefs] = useState<Preferences | null>(null);
    const [readiness, setReadiness] = useState<ReadinessEntry[]>([]);
    const [resume, setResume] = useState<ResumeData>(DEFAULT_RESUME);
    const [atsScore, setAtsScore] = useState(0);

    useEffect(() => {
        const storedJobs = localStorage.getItem(STORAGE_KEYS.JOBS);
        if (storedJobs) setJobs(JSON.parse(storedJobs));

        const storedSaved = localStorage.getItem(STORAGE_KEYS.SAVED_IDS);
        if (storedSaved) setSavedJobIds(JSON.parse(storedSaved));

        const storedPrefs = localStorage.getItem(STORAGE_KEYS.PREFERENCES);
        if (storedPrefs) setPrefs(JSON.parse(storedPrefs));

        const storedReadiness = localStorage.getItem(STORAGE_KEYS.READINESS);
        if (storedReadiness) setReadiness(JSON.parse(storedReadiness));

        const storedResume = localStorage.getItem(STORAGE_KEYS.RESUME);
        if (storedResume) setResume(JSON.parse(storedResume));

        const storedAts = localStorage.getItem(STORAGE_KEYS.ATS_SCORE);
        if (storedAts) setAtsScore(Number(storedAts));
    }, []);

    const saveJobs = (newJobs: Job[]) => {
        setJobs(newJobs);
        localStorage.setItem(STORAGE_KEYS.JOBS, JSON.stringify(newJobs));
    };

    const saveSavedIds = (ids: string[]) => {
        setSavedJobIds(ids);
        localStorage.setItem(STORAGE_KEYS.SAVED_IDS, JSON.stringify(ids));
    };

    const updatePrefs = (newSpecs: Preferences) => {
        setPrefs(newSpecs);
        localStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(newSpecs));
    };

    const addReadinessEntry = (entry: ReadinessEntry) => {
        const next = [entry, ...readiness];
        setReadiness(next);
        localStorage.setItem(STORAGE_KEYS.READINESS, JSON.stringify(next));
    };

    const updateReadinessEntry = (id: string, updates: Partial<ReadinessEntry>) => {
        const next = readiness.map(r => r.id === id ? { ...r, ...updates, updatedAt: new Date().toISOString() } : r);
        setReadiness(next);
        localStorage.setItem(STORAGE_KEYS.READINESS, JSON.stringify(next));
    };

    const updateResume = (data: ResumeData) => {
        setResume(data);
        localStorage.setItem(STORAGE_KEYS.RESUME, JSON.stringify(data));
    };

    const updateAtsScore = (score: number) => {
        setAtsScore(score);
        localStorage.setItem(STORAGE_KEYS.ATS_SCORE, JSON.stringify(score));
    };

    const unifiedState: UnifiedStore = {
        jobs,
        savedJobIds,
        preferences: prefs,
        readiness,
        resume,
        atsScore
    };

    return {
        ...unifiedState,
        saveJobs,
        saveSavedIds,
        updatePrefs,
        addReadinessEntry,
        updateReadinessEntry,
        updateResume,
        updateAtsScore
    };
};
