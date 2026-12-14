@props(['project', 'number'])
{{-- The text sits on the part of the card that the next card leaves uncovered. --}}
<article class="stack-card" data-look="{{ ($number - 1) % 6 + 1 }}">
    <div class="stack-text">
        <p class="stack-number" aria-hidden="true">{{ sprintf('%02d', $number) }}</p>
        <h3 class="text-lg leading-snug font-bold">
            <a href="{{ route('projects.show', $project) }}" class="after:absolute after:inset-0">{{ $project->title }}</a>
        </h3>
        <p class="text-sm leading-normal">{{ $project->summary }}</p>
        <div class="flex flex-wrap items-center gap-x-4 text-sm font-medium">
            @if ($project->is_upcoming)
                <span class="stack-badge">Coming soon</span>
            @endif
            @if ($project->demo_url)
                <a href="{{ $project->demo_url }}" target="_blank" rel="noopener" aria-label="Live demo of {{ $project->title }}" class="stack-link"><x-icon name="external-link" class="size-4!" />Live demo</a>
            @endif
            @if ($project->repository_url)
                <a href="{{ $project->repository_url }}" target="_blank" rel="noopener" aria-label="GitHub code of {{ $project->title }}" class="stack-link"><x-icon set="social" name="github" class="size-4!" />GitHub</a>
            @endif
        </div>
    </div>
    <div class="stack-shot">
        @if ($project->imageUrl())
            <img src="{{ $project->imageUrl() }}" alt="" width="712" height="400" loading="lazy">
        @else
            <x-icon name="folder-git-2" class="size-10!" />
        @endif
    </div>
</article>
