<x-layouts.site :title="$project->title" :description="$project->summary">
    <article class="wrap flex flex-col gap-10 py-10 lg:py-14">
        <a href="{{ route('projects.index') }}" class="flex min-h-11 w-fit items-center gap-2 text-accent hover:underline"><x-icon name="arrow-left" class="size-4!" />All projects</a>
        <div class="grid items-start gap-10 lg:grid-cols-[1fr_1.1fr]">
            <div class="flex flex-col gap-6">
                <div class="flex flex-col gap-3">
                    <h1 class="text-4xl font-bold tracking-tight sm:text-5xl">{{ $project->title }}</h1>
                    <p class="text-xl text-accent">{{ $project->summary }}</p>
                </div>
                @if ($project->description)
                    <p class="prose-text whitespace-pre-line">{{ $project->description }}</p>
                @endif
                <div class="flex flex-col gap-3">
                    <h2 class="font-bold">Built with</h2>
                    <ul class="flex flex-wrap gap-2">
                        @foreach ($project->technologies as $technology)
                            <li class="chip text-base!">{{ $technology }}</li>
                        @endforeach
                    </ul>
                </div>
                <div class="flex flex-wrap gap-4">
                    @if ($project->demo_url)
                        <a href="{{ $project->demo_url }}" target="_blank" rel="noopener" class="button button-solid">Live Demo <x-icon name="external-link" /></a>
                    @endif
                    @if ($project->repository_url)
                        <a href="{{ $project->repository_url }}" target="_blank" rel="noopener" class="button button-outline"><x-icon set="social" name="github" />GitHub</a>
                    @endif
                    <a href="{{ route('home') }}#contact" class="button button-outline">Ask about this project</a>
                </div>
            </div>
            @if ($project->imageUrl())
                <img src="{{ $project->imageUrl() }}" alt="{{ $project->title }}" width="712" height="400" class="panel aspect-video w-full object-cover" style="view-transition-name: project-{{ $project->id }}">
            @endif
        </div>
    </article>

    @if ($otherProjects->isNotEmpty())
        <section class="section">
            <div class="wrap flex flex-col gap-8">
                <h2 class="text-2xl font-bold">More projects</h2>
                <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    @foreach ($otherProjects as $otherProject)
                        <x-project-card :project="$otherProject" />
                    @endforeach
                </div>
            </div>
        </section>
    @endif
</x-layouts.site>
