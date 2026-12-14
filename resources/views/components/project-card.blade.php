@props(['project', 'heading' => 'h3'])
<article {{ $attributes->class('panel panel-hover spotlight project-card group relative flex flex-col overflow-hidden') }}>
    <div class="relative aspect-video overflow-hidden bg-raised" data-media style="view-transition-name: project-{{ $project->id }}">
        <div class="size-full" data-media-inner>
            @if ($project->imageUrl())
                <img src="{{ $project->imageUrl() }}" alt="" width="712" height="400" loading="lazy" class="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-108">
            @else
                <div class="grid size-full place-items-center text-accent"><x-icon name="folder-git-2" class="size-10!" /></div>
            @endif
        </div>
        @if ($project->description)
            {{-- A preview for mouse and keyboard users; the same text is on the project page. --}}
            <p class="project-details" aria-hidden="true"><span class="line-clamp-4">{{ $project->description }}</span></p>
        @endif
    </div>
    <div class="flex grow flex-col gap-3 p-5">
        <{{ $heading }} class="text-lg font-bold">
            <a href="{{ route('projects.show', $project) }}" class="after:absolute after:inset-0 group-hover:text-accent">{{ $project->title }}</a>
        </{{ $heading }}>
        <p class="text-muted">{{ $project->summary }}</p>
        <ul class="flex flex-wrap gap-2" aria-label="Technologies">
            @foreach ($project->technologies as $technology)
                <li class="chip project-chip" style="--i: {{ $loop->index }}">{{ $technology }}</li>
            @endforeach
        </ul>
        <div class="mt-auto flex flex-wrap items-center gap-x-5 pt-1 text-sm font-medium">
            @if ($project->demo_url)
                <a href="{{ $project->demo_url }}" target="_blank" rel="noopener" class="relative z-10 flex min-h-11 items-center gap-2 text-accent hover:underline"><x-icon name="external-link" class="size-4!" />Live Demo</a>
            @endif
            @if ($project->repository_url)
                <a href="{{ $project->repository_url }}" target="_blank" rel="noopener" class="relative z-10 flex min-h-11 items-center gap-2 hover:underline"><x-icon set="social" name="github" class="size-4!" />GitHub</a>
            @endif
            @if (! $project->demo_url && ! $project->repository_url)
                <span class="flex min-h-11 items-center gap-2 text-accent" aria-hidden="true">View details <x-icon name="arrow-right" class="size-4! transition-transform group-hover:translate-x-1" /></span>
            @endif
        </div>
    </div>
</article>
