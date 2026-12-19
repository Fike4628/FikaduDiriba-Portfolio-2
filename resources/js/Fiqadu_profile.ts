/**
 * Structured developer profile for Fiqadu Diriba.
 *
 * Bundled by Vite and used for interactive presentation: the intro greeting and
 * the profile terminal on /about. The pages themselves are rendered by Blade
 * from the database, so after changing something in the admin, update it here
 * too if the terminal should say the same thing.
 */

export interface TimelineEntry {
    period: string;
    title: string;
    organization?: string;
    detail?: string;
}

export interface ProjectEntry {
    title: string;
    summary: string;
    technologies: string[];
}

export interface ProfessionalLink {
    label: string;
    url: string;
}

export interface DeveloperProfile {
    fullName: string;
    firstName: string;
    title: string;
    tagline: string;
    introduction: string;
    objective: string;
    location: string;
    email: string;
    education: TimelineEntry[];
    journey: TimelineEntry[];
    skills: Record<'frontend' | 'backend' | 'databases' | 'tools', string[]>;
    languages: string[];
    featuredProjects: ProjectEntry[];
    futureProjects: ProjectEntry[];
    links: ProfessionalLink[];
}

export const profile: DeveloperProfile = {
    fullName: 'Fiqadu Diriba',
    firstName: 'Fiqadu',
    title: 'Full-Stack Developer',
    tagline: 'Turning Ideas Into Real Solutions.',
    introduction:
        "I'm a 4th year Software Engineering student at Haramaya University and a full-stack developer with a passion for building innovative web and mobile solutions that solve real-world problems.",
    objective:
        'To grow as a full-stack developer by building reliable, user-friendly software that solves real-world problems.',
    location: 'Haramaya University, Ethiopia',
    email: 'fiqadudiriba4@gmail.com',

    education: [{ period: '2023 – Present', title: 'Software Engineering', organization: 'Haramaya University' }],

    journey: [
        { period: '2023 – 2026', title: 'Web Developer', organization: 'Personal Projects', detail: 'Building 15+ full-stack projects.' },
        { period: 'Summer 2026', title: 'Software Development Intern (Remote)', organization: 'Sof Omar Technologies', detail: 'Built and improved features of web applications with a remote team, on both frontend and backend.' },
    ],

    skills: {
        frontend: ['JavaScript (ES6+)', 'React.js', 'Tailwind CSS', 'Bootstrap', 'CSS3'],
        backend: ['Node.js', 'Express.js', 'Laravel', 'Go'],
        databases: ['MySQL', 'PostgreSQL'],
        tools: ['Git', 'GitHub'],
    },

    languages: ['JavaScript', 'PHP', 'Go', 'Java', 'Python', 'C++'],

    featuredProjects: [
        { title: 'Rental House System', summary: 'Manage rental properties easily.', technologies: ['React', 'Node.js', 'MySQL'] },
        { title: 'School Management', summary: 'Manage schools efficiently.', technologies: ['React', 'Node.js', 'MySQL'] },
        { title: 'Health Center System', summary: 'Digital health management.', technologies: ['React', 'Node.js', 'MySQL'] },
    ],

    // Add what you plan to build next. The terminal's "future" command appears once this has an entry.
    futureProjects: [],

    // Add profile URLs, for example { label: 'GitHub', url: 'https://github.com/your-username' }.
    links: [
        { label: 'GitHub', url: 'https://github.com/Fike4628/' },
        { label: 'LinkedIn', url: 'https://www.linkedin.com/in/fike4628' },
        { label: 'X', url: 'https://x.com/fike4628' },
        { label: 'YouTube', url: 'https://www.youtube.com/@Fiike4628' },
    ],
};
