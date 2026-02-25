import type { ResumeData } from './unifiedStore';

export const calculateATSScore = (resume: ResumeData, jd: string): number => {
    if (!jd) return 0;

    let score = 0;
    const jdLower = jd.toLowerCase();

    // 1. Keyword Matching (40%)
    const allResumeSkills = [
        ...resume.skills.technical,
        ...resume.skills.soft,
        ...resume.skills.tools
    ].map(s => s.toLowerCase());

    const matchedSkills = allResumeSkills.filter(skill => jdLower.includes(skill));
    score += Math.min((matchedSkills.length / 10) * 40, 40);

    // 2. Section Completeness (20%)
    if (resume.summary) score += 5;
    if (resume.experience.length > 0) score += 5;
    if (resume.projects.length > 0) score += 5;
    if (resume.education.length > 0) score += 5;

    // 3. Formatting & Structure (20%)
    if (resume.personalInfo.email && resume.personalInfo.phone) score += 10;
    if (resume.links.linkedin || resume.links.github) score += 10;

    // 4. Quantifiable Impact (20%)
    const impactKeywords = ['built', 'optimized', 'developed', 'increased', 'reduced', 'led', 'managed'];
    const experiencesText = resume.experience.map(e => e.description.toLowerCase()).join(' ');
    const projectsText = resume.projects.map(p => p.description.toLowerCase()).join(' ');
    const fullText = experiencesText + ' ' + projectsText;

    const impactCount = impactKeywords.filter(kw => fullText.includes(kw)).length;
    score += Math.min((impactCount / 5) * 20, 20);

    return Math.round(score);
};

export const suggestResumeOptimizations = (resume: ResumeData, jd: string): string[] => {
    const suggestions: string[] = [];
    const jdLower = jd.toLowerCase();

    const techSkills = ['React', 'Node.js', 'Python', 'Java', 'TypeScript', 'SQL', 'AWS', 'Docker', 'Kubernetes'];
    const missingSkills = techSkills.filter(skill =>
        jdLower.includes(skill.toLowerCase()) &&
        !resume.skills.technical.map(s => s.toLowerCase()).includes(skill.toLowerCase())
    );

    if (missingSkills.length > 0) {
        suggestions.push(`Add relevant technical skills: ${missingSkills.join(', ')}`);
    }

    if (resume.summary.length < 50) suggestions.push("Strengthen your professional summary to highlight core strengths.");

    return suggestions;
};
