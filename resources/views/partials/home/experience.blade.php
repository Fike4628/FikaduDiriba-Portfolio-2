<section id="experience" data-nav-section class="section overflow-x-clip bg-panel/40">
    <div class="wrap flex flex-col gap-10">
        <div class="flex flex-wrap items-end justify-between gap-6">
            <x-section-heading title="My Professional Journey" subtitle="Study, personal projects and work." />
            <a href="{{ route('resume') }}" class="button button-outline">View Resume <x-icon name="arrow-right" class="icon-nudge" /></a>
        </div>
        {{-- The curve has room for four milestones; a longer history reads better as a list. --}}
        @if ($experiences->count() <= 4)
            <x-journey :$experiences />
        @else
            <x-timeline :$experiences />
        @endif
    </div>
</section>
