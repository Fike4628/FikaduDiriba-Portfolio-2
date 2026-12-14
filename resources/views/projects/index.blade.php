<x-layouts.site title="Projects" description="Full-stack projects by {{ $profile->name }}.">
    <div class="wrap flex flex-col gap-10 py-14 lg:py-20">
        <div class="flex flex-col gap-3">
            <h1 class="text-gradient w-fit text-4xl font-bold tracking-tight sm:text-5xl">All Projects</h1>
            <p class="text-lg text-muted">Full-stack applications I have built.</p>
        </div>
        <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            @forelse ($projects as $project)
                <x-project-card :$project heading="h2" />
            @empty
                <p class="text-muted">New projects are on the way.</p>
            @endforelse
        </div>
        {{ $projects->links() }}
    </div>
</x-layouts.site>
