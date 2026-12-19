@php
    /*
     * Where each skill's ball sits (keyed by its icon): its short id for the strings, its place on wide and narrow
     * screens, its size, and the project technologies that count as using it. 'alsoIn' adds projects (by slug) whose
     * code was checked on GitHub but whose technology list does not name the skill: the five React projects are
     * written in JavaScript (.js/.jsx, no TypeScript).
     * 'alsoUsed' names work that is not a project in the list, such as this portfolio itself (built with Laravel and Tailwind CSS, kept in Git).
     */
    $skillLayout = [
        'javascript' => ['id' => 'js', 'at' => '0.37,0.24', 'slim' => '0.5,0.08', 'size' => 116, 'uses' => ['JavaScript'], 'alsoIn' => ['online-friendship-community', 'sport-league-hub', 'health-center-system', 'school-management', 'rental-house-system']],
        'react' => ['id' => 'react', 'at' => '0.2,0.17', 'slim' => '0.18,0.12', 'size' => 124, 'uses' => ['React', 'React.js']],
        'tailwindcss' => ['id' => 'tw', 'at' => '0.075,0.46', 'slim' => '0.17,0.33', 'size' => 112, 'uses' => ['Tailwind CSS'], 'alsoUsed' => ['This portfolio']],
        'css3' => ['id' => 'css', 'at' => '0.19,0.77', 'slim' => '0.17,0.56', 'size' => 96, 'uses' => ['CSS', 'CSS3']],
        'bootstrap' => ['id' => 'bs', 'at' => '0.35,0.84', 'slim' => '0.18,0.8', 'size' => 102, 'uses' => ['Bootstrap']],
        'nodejs' => ['id' => 'node', 'at' => '0.49,0.5', 'slim' => '0.51,0.31', 'size' => 128, 'uses' => ['Node.js']],
        'express' => ['id' => 'ex', 'at' => '0.65,0.24', 'slim' => '0.84,0.36', 'size' => 112, 'uses' => ['Express.js', 'Express']],
        'laravel' => ['id' => 'lv', 'at' => '0.52,0.86', 'slim' => '0.52,0.78', 'size' => 112, 'uses' => ['Laravel'], 'alsoUsed' => ['This portfolio']],
        'go' => ['id' => 'go', 'at' => '0.93,0.66', 'slim' => '0.84,0.84', 'size' => 92, 'uses' => ['Go']],
        'mysql' => ['id' => 'my', 'at' => '0.67,0.72', 'slim' => '0.52,0.55', 'size' => 116, 'uses' => ['MySQL']],
        'postgresql' => ['id' => 'pg', 'at' => '0.81,0.44', 'slim' => '0.83,0.6', 'size' => 120, 'uses' => ['PostgreSQL']],
        'github' => ['id' => 'git', 'at' => '0.84,0.12', 'slim' => '0.83,0.12', 'size' => 112, 'uses' => ['Git', 'GitHub', 'Git & GitHub'], 'alsoUsed' => ['This portfolio']],
    ];
    /* Each group's colour in the dark theme, and a deeper one that reads on the light theme's cream. */
    $groupColors = ['frontend' => '#2DD4BF', 'backend' => '#FF7F78', 'database' => '#7DB0FF', 'tools' => '#FFC65C'];
    $lightGroupColors = ['frontend' => '#0D9488', 'backend' => '#DC4C43', 'database' => '#3567D1', 'tools' => '#C27F06'];
    $strings = ['js-react', 'js-node', 'js-git', 'react-tw', 'react-node', 'tw-css', 'css-bs', 'bs-lv', 'lv-my', 'node-ex', 'node-my', 'ex-pg', 'pg-go', 'git-ex', 'git-go'];

    /* Skills in the order of the layout; a skill added later sits in the middle and finds its own place. */
    $order = array_flip(array_keys($skillLayout));
    $skillBalls = $skills->sortBy(fn ($skill) => $order[$skill->icon] ?? PHP_INT_MAX)->values()->map(function ($skill) use ($skillLayout, $projects) {
        $layout = $skillLayout[$skill->icon] ?? ['id' => 'skill'.$skill->id, 'at' => '0.5,0.5', 'slim' => '0.5,0.5', 'size' => 104, 'uses' => [$skill->name]];
        $usedIn = $projects->filter(fn ($project) => count(array_intersect($layout['uses'], $project->technologies ?? [])) > 0 || in_array($project->slug, $layout['alsoIn'] ?? [], true))->pluck('title');

        return ['skill' => $skill, 'used' => $usedIn->concat($layout['alsoUsed'] ?? [])->implode(', ')] + $layout;
    });
    $ballIds = $skillBalls->pluck('id')->all();
    $links = collect($strings)->filter(fn ($string) => count(array_diff(explode('-', $string), $ballIds)) === 0)->implode(' ');
    $groups = $skills->pluck('category')->unique()->sortBy(fn ($category) => array_search($category->value, array_keys($groupColors)))->values();
@endphp
{{-- Skills: each skill is a glass ball, and strings of light join the tools that work together (script: resources/js/skill-web.ts). --}}
<section class="sk" id="skills" data-nav-section aria-labelledby="sk-title" data-links="{{ $links }}">
<div class="sk-wrap">
<div class="sk-head"><div><h2 id="sk-title">My Skills</h2><p>Strings join the tools that work together.</p></div><div class="sk-pick" role="group" aria-label="Choose a group"><button type="button" data-sk="" aria-pressed="true">All</button>@foreach ($groups as $group)<button type="button" data-sk="{{ $group->label() }}" aria-pressed="false">{{ $group->label() }}</button>@endforeach</div></div>
<div class="sk-web"><canvas aria-hidden="true"></canvas><ul>
@foreach ($skillBalls as $ball)
<li><button class="sk-orb" type="button" data-id="{{ $ball['id'] }}" data-group="{{ $ball['skill']->category->label() }}" data-at="{{ $ball['at'] }}" data-slim="{{ $ball['slim'] }}" data-used="{{ $ball['used'] }}" style="--cd: {{ $groupColors[$ball['skill']->category->value] ?? '#2DD4BF' }}; --cl: {{ $lightGroupColors[$ball['skill']->category->value] ?? '#0D9488' }}; --d: {{ $ball['size'] }}px">{{ $ball['skill']->name }}</button></li>
@endforeach
</ul></div>
<p class="sk-note" aria-live="polite">Pull a skill and let go, or move across the strings.</p>
@if ($profile->more_skills)
<p class="sk-more">And more: {{ $profile->more_skills }}</p>
@endif
</div>
</section>
