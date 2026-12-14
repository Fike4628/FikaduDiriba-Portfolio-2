<section id="resume" data-nav-section class="section overflow-hidden bg-panel/40">
    <div class="wrap grid items-center gap-12 lg:grid-cols-2">
        <div class="flex flex-col items-start gap-6">
            <x-section-heading title="My Resume" subtitle="Everything on one page." />
            <p class="prose-text" data-reveal>My education, experience, skills and projects in one place, ready to read, print or save.</p>
            <div class="flex flex-wrap gap-4" data-reveal>
                <a href="{{ route('cv') }}" class="button button-solid download-button">Download CV <x-icon name="download" /></a>
                <a href="{{ route('resume') }}" class="button button-outline">View Resume <x-icon name="arrow-right" class="icon-nudge" /></a>
            </div>
        </div>

        {{-- A miniature of the resume page. Decorative: the buttons beside it lead to the real one. --}}
        <a href="{{ route('resume') }}" class="resume-preview" data-resume data-tilt="7" tabindex="-1" aria-hidden="true">
            <span class="resume-sheet" style="--lift: -2"></span>
            <span class="resume-sheet" style="--lift: -1"></span>
            <span class="resume-sheet resume-front spotlight">
                <span class="flex items-center gap-3" data-resume-row>
                    <x-logo class="size-11 text-accent" />
                    <span><span class="block text-xl leading-tight font-bold">{{ $profile->name }}</span><span class="text-sm text-accent">{{ $profile->title }}</span></span>
                </span>
                <span class="resume-rule"></span>
                <span class="text-sm font-bold text-accent" data-resume-row>Experience</span>
                @foreach ($experiences->take(3) as $experience)
                    <span class="flex justify-between gap-3 text-xs" data-resume-row><span class="truncate font-medium">{{ $experience->title }}</span><span class="shrink-0 text-muted">{{ $experience->period }}</span></span>
                @endforeach
                <span class="resume-rule"></span>
                <span class="text-sm font-bold text-accent" data-resume-row>Skills</span>
                <span class="flex flex-wrap gap-1.5" data-resume-row>
                    @foreach ($skills->take(8) as $skill)
                        <span class="chip text-xs!">{{ $skill->name }}</span>
                    @endforeach
                </span>
                <span class="resume-rule"></span>
                <span class="text-sm font-bold text-accent" data-resume-row>Projects</span>
                @foreach ($projects->take(3) as $project)
                    <span class="truncate text-xs" data-resume-row>{{ $project->title }}</span>
                @endforeach
            </span>
        </a>
    </div>
</section>
