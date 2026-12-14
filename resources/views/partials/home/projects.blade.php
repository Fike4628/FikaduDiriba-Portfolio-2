<section id="projects" data-nav-section class="section bg-panel/40">
    <div class="wrap flex flex-col gap-10">
        <div class="flex flex-wrap items-end justify-between gap-6">
            <x-section-heading title="My Projects" subtitle="Some of my recent full-stack projects." />
            <div class="flex flex-wrap items-center gap-3">
                {{-- Shown by JavaScript only when there is something to scroll to. --}}
                <div class="flex gap-2" data-gallery-controls hidden>
                    <button type="button" data-gallery-step="-1" aria-label="Previous projects" class="button button-outline px-3!"><x-icon name="arrow-left" /></button>
                    <button type="button" data-gallery-step="1" aria-label="Next projects" class="button button-outline px-3!"><x-icon name="arrow-right" /></button>
                </div>
                <a href="{{ route('projects.index') }}" class="button button-outline">View All Projects <x-icon name="arrow-right" class="icon-nudge" /></a>
            </div>
        </div>
        <div class="gallery" data-gallery>
            @forelse ($projects as $project)
                <div class="grid">
                    <x-project-card :$project />
                </div>
            @empty
                <p class="text-muted">New projects are on the way.</p>
            @endforelse
        </div>
    </div>
</section>
