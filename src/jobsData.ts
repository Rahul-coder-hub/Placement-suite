export type JobStatus = 'Not Applied' | 'Applied' | 'Rejected' | 'Selected';

export interface StatusUpdate {
    jobId: string;
    jobTitle: string;
    company: string;
    status: JobStatus;
    timestamp: string;
}

export interface Job {
    id: string;
    title: string;
    company: string;
    location: string;
    mode: 'Remote' | 'Hybrid' | 'Onsite';
    experience: 'Fresher' | '0-1' | '1-3' | '3-5';
    skills: string[];
    source: 'LinkedIn' | 'Naukri' | 'Indeed';
    postedDaysAgo: number;
    salaryRange: string;
    applyUrl: string;
    description: string;
    status?: JobStatus;
}

export interface Preferences {
    roleKeywords: string[];
    preferredLocations: string[];
    preferredMode: ('Remote' | 'Hybrid' | 'Onsite')[];
    experienceLevel: string;
    skills: string[];
    minMatchScore: number;
}

export const jobs: Job[] = [
    {
        id: '1',
        title: 'SDE Intern',
        company: 'Amazon',
        location: 'Bangalore',
        mode: 'Onsite',
        experience: 'Fresher',
        skills: ['Java', 'Data Structures', 'Algorithms'],
        source: 'LinkedIn',
        postedDaysAgo: 1,
        salaryRange: '₹40k/month Internship',
        applyUrl: 'https://amazon.jobs/apply/1',
        description: 'Join the Amazon dev team to build scalable cloud solutions. You will work on production code and learn from seasoned engineers in an agile environment.'
    },
    {
        id: '2',
        title: 'Graduate Engineer Trainee',
        company: 'TCS',
        location: 'Pune',
        mode: 'Hybrid',
        experience: 'Fresher',
        skills: ['C++', 'DBMS', 'SQL'],
        source: 'Naukri',
        postedDaysAgo: 3,
        salaryRange: '3.6–4.5 LPA',
        applyUrl: 'https://tcs.com/careers/apply/2',
        description: 'Entry-level position for engineering graduates. Training will be provided in various technologies including cloud, data, and enterprise applications.'
    },
    {
        id: '3',
        title: 'React Developer',
        company: 'Swiggy',
        location: 'Bangalore',
        mode: 'Remote',
        experience: '1-3',
        skills: ['React', 'TypeScript', 'Redux'],
        source: 'LinkedIn',
        postedDaysAgo: 0,
        salaryRange: '12–18 LPA',
        applyUrl: 'https://swiggy.com/careers/apply/3',
        description: 'Looking for a passionate React developer to build high-performance mobile and web interfaces for our million-plus users. Strong focus on UI/UX.'
    },
    {
        id: '4',
        title: 'Junior Backend Developer',
        company: 'Razorpay',
        location: 'Bangalore',
        mode: 'Onsite',
        experience: '0-1',
        skills: ['Go', 'MySQL', 'Redis'],
        source: 'Indeed',
        postedDaysAgo: 2,
        salaryRange: '10–15 LPA',
        applyUrl: 'https://razorpay.com/careers/apply/4',
        description: 'Help us scale our payment infrastructure. You will be responsible for building robust APIs and ensuring high availability of our services.'
    },
    {
        id: '5',
        title: 'Frontend Intern',
        company: 'CRED',
        location: 'Bangalore',
        mode: 'Onsite',
        experience: 'Fresher',
        skills: ['HTML', 'CSS', 'JavaScript'],
        source: 'LinkedIn',
        postedDaysAgo: 5,
        salaryRange: '₹30k/month Internship',
        applyUrl: 'https://cred.club/careers/apply/5',
        description: 'Work with the design team to implement beautiful, pixel-perfect interfaces. Experience with CSS animations and modern JS frameworks is a plus.'
    },
    {
        id: '6',
        title: 'Java Developer',
        company: 'Infosys',
        location: 'Hyderabad',
        mode: 'Hybrid',
        experience: '0-1',
        skills: ['Java', 'Spring Boot', 'Hibernate'],
        source: 'Naukri',
        postedDaysAgo: 4,
        salaryRange: '4–6 LPA',
        applyUrl: 'https://infosys.com/careers/apply/6',
        description: 'Develop and maintain enterprise-grade applications. You should have a solid understanding of object-oriented programming and database design.'
    },
    {
        id: '7',
        title: 'Data Analyst Intern',
        company: 'Flipkart',
        location: 'Bangalore',
        mode: 'Hybrid',
        experience: 'Fresher',
        skills: ['Python', 'SQL', 'Tableau'],
        source: 'LinkedIn',
        postedDaysAgo: 2,
        salaryRange: '₹25k/month Internship',
        applyUrl: 'https://flipkart.com/careers/apply/7',
        description: 'Support the business teams with data-driven insights. You will clean datasets, build visualization dashboards, and report on key performance metrics.'
    },
    {
        id: '8',
        title: 'Python Developer',
        company: 'Zomato',
        location: 'Gurgaon',
        mode: 'Remote',
        experience: 'Fresher',
        skills: ['Python', 'Django', 'PostgreSQL'],
        source: 'Indeed',
        postedDaysAgo: 6,
        salaryRange: '6–9 LPA',
        applyUrl: 'https://zomato.com/careers/apply/8',
        description: 'Build robust backend services for our food delivery platform. Enthusiastic freshers with strong Python skills are encouraged to apply.'
    },
    {
        id: '9',
        title: 'QA Intern',
        company: 'PhonePe',
        location: 'Bangalore',
        mode: 'Onsite',
        experience: 'Fresher',
        skills: ['Manual Testing', 'Selenium', 'Java'],
        source: 'LinkedIn',
        postedDaysAgo: 8,
        salaryRange: '₹20k/month Internship',
        applyUrl: 'https://phonepe.com/careers/apply/9',
        description: 'Assist in the quality assurance process by writing test cases and performing manual/automated testing for our fintech applications.'
    },
    {
        id: '10',
        title: 'React Developer',
        company: 'Zoho',
        location: 'Chennai',
        mode: 'Onsite',
        experience: '1-3',
        skills: ['React', 'JavaScript', 'CSS'],
        source: 'Naukri',
        postedDaysAgo: 1,
        salaryRange: '8–12 LPA',
        applyUrl: 'https://zoho.com/careers/apply/10',
        description: 'Join Zoho to build world-class SaaS products. Looking for developers who love solving complex UI problems and care about performance.'
    }
];

// Helper for generating more jobs (Ensuring 60 items total)
const companies = ['Oracle', 'Adobe', 'Microsoft', 'Google', 'Meta', 'HCL', 'Tech Mahindra', 'LTIMindtree', 'Meesho', 'Delhivery', 'Ola', 'Uber India', 'Urban Company', 'Livspace', 'Byju\'s', 'Unacademy', 'UpGrad', 'Oyo', 'Lenskart', 'Nykka'];
const roles = ['Java Specialist', 'Azure Consultant', 'Cloud Engineer', 'ML Intern', 'Cybersecurity Analyst', 'DevOps Junior', 'Android Developer', 'Swift Developer', 'Full Stack Developer', 'Data Scientist'];
const locations = ['Remote', 'Bangalore', 'Mumbai', 'Pune', 'Hyderabad', 'Chennai', 'Noida', 'Gurgaon'];
const levels = ['Fresher', '0-1', '1-3', '3-5'] as const;
const sources = ['LinkedIn', 'Naukri', 'Indeed'] as const;

if (jobs.length < 60) {
    for (let i = 11; i <= 60; i++) {
        const comp = companies[i % companies.length];
        const role = roles[i % roles.length];
        const loc = locations[i % locations.length];
        const level = levels[i % levels.length];
        const source = sources[i % sources.length];
        const days = Math.floor(Math.random() * 11);
        const salary = i % 2 === 0 ? `${7 + (i % 5)}–${12 + (i % 7)} LPA` : `₹${20 + (i % 20)}k/month Internship`;

        jobs.push({
            id: i.toString(),
            title: role,
            company: comp,
            location: loc === 'Remote' ? 'Anywhere' : loc,
            mode: loc === 'Remote' ? 'Remote' : (i % 3 === 0 ? 'Hybrid' : 'Onsite'),
            experience: level,
            skills: ['JavaScript', 'System Design', 'Communication', 'React', 'Python', 'Node.js', 'AWS'],
            source: source,
            postedDaysAgo: days,
            salaryRange: salary,
            applyUrl: `https://${comp.toLowerCase().replace(' ', '')}.com/apply/${i}`,
            description: `Professional role at ${comp} focused on ${role.toLowerCase()} tasks. You will be part of a dynamic team driving innovation and excellence in the Indian tech ecosystem.`
        });
    }
}

export const extractNumericSalary = (salary: string): number => {
    if (salary.includes('LPA')) {
        const match = salary.match(/(\d+(\.\d+)?)/);
        return match ? parseFloat(match[0]) * 100000 : 0;
    }
    if (salary.includes('/month')) {
        const match = salary.match(/(\d+)/);
        return match ? parseInt(match[0]) * 12 : 0;
    }
    return 0;
};

export const calculateMatchScore = (job: Job, prefs: Preferences): number => {
    let score = 0;
    if (prefs.roleKeywords.some(kw => job.title.toLowerCase().includes(kw.toLowerCase()))) score += 25;
    if (prefs.roleKeywords.some(kw => job.description.toLowerCase().includes(kw.toLowerCase()))) score += 15;
    if (prefs.preferredLocations.some(loc => job.location.toLowerCase() === loc.toLowerCase())) score += 15;
    if (prefs.preferredMode.includes(job.mode)) score += 10;
    if (job.experience === prefs.experienceLevel) score += 10;
    if (prefs.skills.some(skill => job.skills.some(s => s.toLowerCase() === skill.toLowerCase()))) score += 15;
    if (job.postedDaysAgo <= 2) score += 5;
    if (job.source === 'LinkedIn') score += 5;
    return Math.min(score, 100);
};
