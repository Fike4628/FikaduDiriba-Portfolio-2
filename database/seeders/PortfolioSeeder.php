<?php

namespace Database\Seeders;

use App\Enums\ExperienceKind;
use App\Enums\SkillCategory;
use App\Models\Experience;
use App\Models\Profile;
use App\Models\Project;
use App\Models\Service;
use App\Models\Skill;
use App\Models\SocialLink;
use App\Models\Stat;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Seeder;

/**
 * Fills empty tables with the portfolio's initial content. Tables that already
 * hold rows are skipped, so re-running never overwrites edits made in the admin.
 */
class PortfolioSeeder extends Seeder
{
    public function run(): void
    {
        foreach ($this->content() as $model => $rows) {
            if ($model::query()->exists()) {
                continue;
            }

            foreach ($rows as $index => $row) {
                $model::query()->create($model === Profile::class ? $row : [...$row, 'sort_order' => $index + 1]);
            }
        }
    }

    /**
     * @return array<class-string<Model>, list<array<string, mixed>>>
     */
    private function content(): array
    {
        return [
            Profile::class => [[
                'name' => 'Fiqadu Diriba',
                'title' => 'Full-Stack Developer',
                'affiliation' => 'Haramaya University',
                'tagline' => 'Turning Ideas Into Real Solutions.',
                'intro' => 'I build modern, scalable and user-friendly web applications using cutting-edge technologies.',
                'about' => "I'm Fiqadu Diriba, a 4th year Software Engineering student at Haramaya University. I'm a full-stack developer with a passion for building innovative web and mobile solutions that solve real-world problems.",
                'story' => "I started studying Software Engineering at Haramaya University in 2023 and began building my own web projects the same year. Working on complete systems, from interface to server to database, is how I learned how the pieces of an application fit together.\n\nToday I keep building full-stack projects while gaining professional experience as an intern and junior developer.",
                'story_url' => 'https://my-story-website-one.vercel.app/',
                'objective' => 'To grow as a full-stack developer by building reliable, user-friendly software that solves real-world problems.',
                'resume' => <<<'MARKDOWN'
                    ## Profile

                    Fourth-year Software Engineering student at Haramaya University with hands-on experience building full-stack web applications with React.js, Node.js, Express.js and MySQL. Completed a remote software development internship at Sof Omar Technologies and built 15+ projects, including a social community app and several management systems. Uses AI coding tools to work faster while understanding and owning the code. Seeking opportunities to contribute to a development team and grow as a software engineer.

                    ## Experience

                    ### Software Development Intern (Remote) | Summer 2026

                    **Sof Omar Technologies**

                    - Built and improved features of web applications with a remote team, on both frontend and backend
                    - Took part in requirement analysis and planning before development
                    - Debugged and tested features and collaborated with teammates to deliver the project
                    - Received an internship completion certificate

                    ## Projects

                    ### Online Friendship Community

                    Social networking web app (PWA) where members join with a one-time membership, make friends, communicate, share experiences and take part in community activities. [github.com/Fike4628/Online-Friendship-Community](https://github.com/Fike4628/Online-Friendship-Community)

                    ### Student Management System

                    Web application to manage student records and registration, with user login and academic administration features.

                    ### Health Center Management System

                    System to manage patient registration, appointments and health-center records.

                    ### Rental House Management System

                    Application for owners to list houses and track tenants and rent payments.

                    *Source code and live demos: see Portfolio and GitHub.*
                    MARKDOWN,
                'resume_sidebar' => <<<'MARKDOWN'
                    ## Contact

                    - [+251 917 859 951](tel:+251917859951)
                    - [fiqadudiriba4@gmail.com](mailto:fiqadudiriba4@gmail.com)
                    - Haramaya, Ethiopia
                    - [fikadudiriba-portfolio-2.ethiodeploy.app](https://fikadudiriba-portfolio-2.ethiodeploy.app/)
                    - [github.com/Fike4628](https://github.com/Fike4628)

                    ## Education

                    ### B.Sc. in Software Engineering

                    Haramaya University, Ethiopia
                    2023 – Present · 4th Year
                    Expected graduation: 2028

                    ## Skills

                    #### Frontend

                    HTML5, CSS3, JavaScript, React.js, Tailwind CSS, Bootstrap

                    #### Backend

                    Node.js, Express.js, PHP, Laravel, Go, REST APIs

                    #### Databases

                    MySQL, PostgreSQL (basic)

                    #### Languages

                    JavaScript, PHP, Go, Python, Java, C++

                    #### Tools

                    Git, GitHub, AI coding assistants

                    ## Languages

                    - Afaan Oromo | Native
                    - Amharic | Fluent
                    - English | Fluent
                    MARKDOWN,
                'resume_photo' => 'images/resume-face.jpg',
                'highlights' => ['Software Engineering Student – HU', 'Full-Stack Developer', 'Open Source Contributor', 'AI Enthusiast'],
                'more_skills' => 'Java, Python, C++, REST APIs',
                'email' => 'fiqadudiriba4@gmail.com',
                'phones' => ['+251 917 859951', '+251 708 859951'],
                'location' => 'Haramaya University, Ethiopia',
                'hero_image' => 'images/hero.jpg',
                'about_image' => 'images/about.jpg',
            ]],
            Stat::class => [
                ['value' => '15+', 'label' => 'Projects Completed'],
                ['value' => '3+', 'label' => 'Years Learning'],
                ['value' => '2+', 'label' => 'Years Building Projects'],
                ['value' => '100%', 'label' => 'Passion'],
            ],
            Skill::class => [
                ['name' => 'JavaScript (ES6+)', 'icon' => 'javascript', 'category' => SkillCategory::Frontend],
                ['name' => 'React.js', 'icon' => 'react', 'category' => SkillCategory::Frontend],
                ['name' => 'Node.js', 'icon' => 'nodejs', 'category' => SkillCategory::Backend],
                ['name' => 'Express.js', 'icon' => 'express', 'category' => SkillCategory::Backend],
                ['name' => 'Laravel (PHP)', 'icon' => 'laravel', 'category' => SkillCategory::Backend],
                ['name' => 'Go', 'icon' => 'go', 'category' => SkillCategory::Backend],
                ['name' => 'Tailwind CSS', 'icon' => 'tailwindcss', 'category' => SkillCategory::Frontend],
                ['name' => 'Bootstrap', 'icon' => 'bootstrap', 'category' => SkillCategory::Frontend],
                ['name' => 'CSS3', 'icon' => 'css3', 'category' => SkillCategory::Frontend],
                ['name' => 'MySQL', 'icon' => 'mysql', 'category' => SkillCategory::Database],
                ['name' => 'PostgreSQL', 'icon' => 'postgresql', 'category' => SkillCategory::Database],
                ['name' => 'Git & GitHub', 'icon' => 'github', 'category' => SkillCategory::Tools],
            ],
            Project::class => [
                [
                    'title' => 'Online Friendship Community',
                    'summary' => 'A social community that installs like an app.',
                    'description' => 'A social networking web app where members join with a one-time membership, make friends, communicate, share experiences and take part in community activities. It is a PWA, so it can be installed on a phone.',
                    'technologies' => ['React', 'Vite', 'Tailwind CSS', 'PWA', 'Node.js', 'Express.js', 'Go', 'PostgreSQL'],
                    'image' => 'images/friendship-community.jpg',
                    'repository_url' => 'https://github.com/Fike4628/Online-Friendship-Community',
                    'is_featured' => true,
                ],
                [
                    'title' => 'Sport League Hub',
                    'summary' => 'The digital home of Sagure Town sports.',
                    'description' => 'A full-stack platform that manages and promotes sports in Sagure Town, including football, athletics, taekwondo and youth sports. It brings together league management, statistics, media sharing, blogs and live interaction, with role-based access from visitor to super admin.',
                    'technologies' => ['React', 'Vite', 'Tailwind CSS', 'Node.js', 'Express.js', 'PostgreSQL', 'Socket.IO', 'Cloudinary', 'JWT'],
                    'image' => 'images/sport-league-hub.jpg',
                    'repository_url' => 'https://github.com/Fike4628/Sagure-Town-eague-Hub',
                    'is_featured' => true,
                ],
                [
                    'title' => 'Ethiopia Orthodox Hymns',
                    'summary' => 'Ethiopian Orthodox hymns, organised and searchable.',
                    'description' => 'A website for storing and reading Ethiopian Orthodox Church hymns. Hymns are organised by category and can be searched, the interface supports Amharic, Afaan Oromo and English, and an admin dashboard manages the collection.',
                    'technologies' => ['HTML', 'CSS', 'PHP', 'MySQL'],
                    'image' => 'images/orthodox-hymns.jpg',
                    'demo_url' => 'https://ethiopia-orthodox-hymns.infinityfree.me/',
                    'repository_url' => 'https://github.com/Fike4628/orthodox_hymns',
                    'is_featured' => true,
                ],
                [
                    'title' => 'Health Center System',
                    'summary' => 'Digital health management.',
                    'description' => 'A full-stack web application that brings health center management online, with a React interface, a Node.js backend and a MySQL database.',
                    'technologies' => ['React', 'Node.js', 'MySQL'],
                    'image' => 'images/health-center.jpg',
                    'repository_url' => 'https://github.com/Fike4628/Sagure-HCMS',
                    'is_featured' => true,
                ],
                [
                    'title' => 'School Management',
                    'summary' => 'Manage schools efficiently.',
                    'description' => 'A full-stack web application for managing a school, with a React interface, a Node.js backend and a MySQL database.',
                    'technologies' => ['React', 'Node.js', 'MySQL'],
                    'image' => 'images/school.jpg',
                    'repository_url' => 'https://github.com/Fike4628/sssms',
                    'is_featured' => true,
                ],
                [
                    'title' => 'Rental House System',
                    'summary' => 'Manage rental properties easily.',
                    'description' => 'A full-stack web application for managing rental properties, with a React interface, a Node.js backend and a MySQL database.',
                    'technologies' => ['React', 'Node.js', 'MySQL'],
                    'image' => 'images/rental-house.jpg',
                    'repository_url' => 'https://github.com/Fike4628/Rental-house-system',
                    'is_featured' => true,
                ],
            ],
            Experience::class => [
                ['kind' => ExperienceKind::Education, 'period' => '2023 – Present', 'title' => 'Software Engineering Student', 'organization' => 'Haramaya University'],
                ['kind' => ExperienceKind::Work, 'period' => '2023 – 2026', 'title' => 'Web Developer', 'organization' => 'Personal Projects', 'description' => 'Building 15+ full-stack projects.'],
                ['kind' => ExperienceKind::Work, 'period' => 'Summer 2026', 'title' => 'Software Development Intern (Remote)', 'organization' => 'Sof Omar Technologies', 'description' => "Built and improved features of web applications with a remote team, on both frontend and backend\nDebugged and tested features and collaborated with teammates to deliver the project"],
            ],
            Service::class => [
                ['title' => 'Full-Stack Web Development', 'icon' => 'code-xml', 'description' => 'Complete web applications: the interface, the server and the database behind it.'],
                ['title' => 'API Development & Integration', 'icon' => 'network', 'description' => 'REST APIs for your own product, and connections to services you already use.'],
                ['title' => 'Database Design & Optimization', 'icon' => 'database', 'description' => 'Clear schemas and well-indexed queries in MySQL and PostgreSQL.'],
                ['title' => 'UI/UX with Modern Tech', 'icon' => 'monitor-smartphone', 'description' => 'Responsive interfaces that are easy to use on every screen.'],
                ['title' => 'Consulting & Technical Support', 'icon' => 'headset', 'description' => 'Help choosing an approach, fixing problems and keeping a system running.'],
            ],
            SocialLink::class => [
                ['platform' => 'GitHub', 'icon' => 'github', 'url' => 'https://github.com/Fike4628/'],
                ['platform' => 'LinkedIn', 'icon' => 'linkedin', 'url' => 'https://www.linkedin.com/in/fike4628'],
                ['platform' => 'X', 'icon' => 'x', 'url' => 'https://x.com/fike4628'],
                ['platform' => 'YouTube', 'icon' => 'youtube', 'url' => 'https://www.youtube.com/@Fiike4628'],
                ['platform' => 'Reddit', 'icon' => 'reddit'],
                ['platform' => 'Bluesky', 'icon' => 'bluesky'],
            ],
        ];
    }
}
