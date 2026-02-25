export const SKILL_CATEGORIES = {
    "Core CS": ["DSA", "OOP", "DBMS", "OS", "Networks"],
    "Languages": ["Java", "Python", "JavaScript", "TypeScript", "C", "C++", "C#", "Go"],
    "Web": ["React", "Next.js", "Node.js", "Express", "REST", "GraphQL"],
    "Data": ["SQL", "MongoDB", "PostgreSQL", "MySQL", "Redis"],
    "Cloud/DevOps": ["AWS", "Azure", "GCP", "Docker", "Kubernetes", "CI/CD", "Linux"],
    "Testing": ["Selenium", "Cypress", "Playwright", "JUnit", "Pytest"]
};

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

export const analyzeJD = (company: string, role: string, jdText: string): ReadinessEntry => {
    const extractedSkills: Record<string, string[]> = {
        coreCS: [],
        languages: [],
        web: [],
        data: [],
        cloud: [],
        testing: [],
        other: []
    };
    const skillConfidenceMap: Record<string, 'know' | 'practice'> = {};
    const allSkills: string[] = [];
    let detectedCategoriesCount = 0;

    const categoryMap: Record<string, string> = {
        "Core CS": "coreCS",
        "Languages": "languages",
        "Web": "web",
        "Data": "data",
        "Cloud/DevOps": "cloud",
        "Testing": "testing"
    };

    Object.entries(SKILL_CATEGORIES).forEach(([category, skills]) => {
        const matched = skills.filter(skill =>
            new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(jdText)
        );
        if (matched.length > 0) {
            const schemaKey = categoryMap[category];
            extractedSkills[schemaKey] = matched;
            matched.forEach(s => skillConfidenceMap[s] = 'practice');
            allSkills.push(...matched);
            detectedCategoriesCount++;
        }
    });

    if (allSkills.length === 0) {
        extractedSkills.other = ["Communication", "Problem solving", "Basic coding", "Projects"];
        extractedSkills.other.forEach(s => {
            skillConfidenceMap[s] = 'practice';
            allSkills.push(s);
        });
    }

    const enterpriseList = ["Amazon", "Google", "Microsoft", "Meta", "Apple", "Netflix", "TCS", "Infosys", "Wipro", "HCL", "Accenture", "IBM", "Oracle", "Salesforce", "Cisco", "Intel"];
    const isEnterprise = enterpriseList.some(e => new RegExp(e, 'i').test(company));

    const companyIntel = {
        industry: jdText.match(/finance|fintech|bank/i) ? "FinTech" :
            jdText.match(/health|medical/i) ? "HealthTech" :
                jdText.match(/e-commerce|retail/i) ? "E-commerce" : "Technology Services",
        size: isEnterprise ? "Enterprise (2000+)" : (company.length > 0 ? "Startup (<200)" : "N/A"),
        hiringFocus: isEnterprise ? "Structured DSA + Core Fundamentals" : "Practical Problem Solving + Stack Depth",
        isEnterprise
    };

    let rounds = [];
    if (isEnterprise) {
        rounds = [
            { roundTitle: "Round 1: OA & Aptitude", whyItMatters: "To filter candidates based on logical reasoning and basic coding speed.", focusAreas: ["Speed-coding DSA", "Aptitude MCQs", "Core CS Basics"] },
            { roundTitle: "Round 2: Technical Interview I", whyItMatters: "Deep dive into Data Structures and Algorithm efficiency.", focusAreas: ["Array/String Logic", "Tree/Graph Traversal", "Complexity Analysis"] },
            { roundTitle: "Round 3: Technical Interview II", whyItMatters: "Evaluates project knowledge and core engineering principles like DBMS/OS.", focusAreas: ["Project Architecture", "System Design Basics", "Core CS (Database/OS)"] },
            { roundTitle: "Round 4: Managerial/HR", whyItMatters: "Assesses cultural fit and alignment with company core values.", focusAreas: ["Behavioral (STAR)", "Conflict Resolution", "Salary/Logistics"] }
        ];
    } else {
        rounds = [
            { roundTitle: "Round 1: Machine Coding / Practical", whyItMatters: "Startups value build speed and your ability to write clean, working code.", focusAreas: [`Build a small ${allSkills[0] || 'Feature'}`, "API Integration", "State Management"] },
            { roundTitle: "Round 2: Technical Discussion", whyItMatters: "Evaluates depth in chosen stack and architectural thinking.", focusAreas: ["Stack-specific deep dive", "Framework internals", "Debugging Skills"] },
            { roundTitle: "Round 3: Founder / Culture Round", whyItMatters: "Ensures you can thrive in a fast-paced, high-ownership environment.", focusAreas: ["Vision alignment", "Product thinking", "High-ownership mindset"] }
        ];
    }

    let score = 35;
    score += Math.min(detectedCategoriesCount * 5, 30);
    if (company.trim()) score += 10;
    if (role.trim()) score += 10;
    if (jdText.length > 800) score += 10;
    score = Math.min(score, 100);

    const plan = [
        { day: "Day 1-2", focus: "Core CS Fundamentals", tasks: ["Basics of Programming", "Core CS Fundamentals (OS/DBMS)", "Aptitude Brush-up"] },
        { day: "Day 3-4", focus: "DSA Topic-wise Practice", tasks: ["DSA Topic-wise Practice", "Coding Problem Solving (LeetCode)", "Algorithm Revision"] },
        { day: "Day 5", focus: "Projects & Portfolio", tasks: ["Project Review", "Resume Alignment", "Stack Deep-dive"] },
        { day: "Day 6", focus: "Mock Drills", tasks: ["Mock Interview Questions", "Behavioral Prep", "Company Research"] },
        { day: "Day 7", focus: "Final Revision", tasks: ["Full Revision", "Weak Area Focus", "Logistics Check"] }
    ];

    const questions: string[] = [];
    const questionTemplates: Record<string, string> = {
        "SQL": "Explain indexing and how it helps in optimizing queries.",
        "React": "Explain state management options in React and their trade-offs.",
        "DSA": "How would you optimize search in sorted versus unsorted data?"
    };

    allSkills.forEach(skill => { if (questionTemplates[skill]) questions.push(questionTemplates[skill]); });

    return {
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        company: company || "",
        role: role || "",
        jd: jdText,
        extractedSkills,
        roundMapping: rounds,
        plan7Days: plan,
        questions: questions.slice(0, 10),
        baseScore: score,
        finalScore: score,
        skillConfidenceMap,
        companyIntel
    };
};
