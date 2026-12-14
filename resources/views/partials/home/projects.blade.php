<section id="projects" data-nav-section class="section overflow-x-clip bg-panel/40">
    <div class="wrap flex flex-wrap items-end justify-between gap-6">
        <x-section-heading title="My Projects" subtitle="Some of my recent full-stack projects." />
        <a href="{{ route('projects.index') }}" class="button button-outline">View All Projects <x-icon name="arrow-right" class="icon-nudge" /></a>
    </div>
    @if ($projects->isEmpty())
        <p class="wrap pt-10 text-muted">New projects are on the way.</p>
    @else
        <ol class="stack" data-stack>
            @foreach ($projects as $project)
                <li><x-project-stack-card :$project :number="$loop->iteration" /></li>
            @endforeach
        </ol>
    @endif
</section>
