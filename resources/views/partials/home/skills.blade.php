<section id="skills" data-nav-section class="section">
    <div class="wrap flex flex-col gap-8">
        <div class="flex flex-wrap items-end justify-between gap-6">
            <x-section-heading title="My Skills" subtitle="Technologies & Tools I Work With" />
            <div class="needs-js flex flex-wrap gap-2" role="group" aria-label="Filter skills">
                @foreach (['all' => 'All', ...$skills->pluck('category')->unique()->mapWithKeys(fn ($category) => [$category->value => $category->label()])] as $value => $label)
                    <button type="button" data-skill-filter="{{ $value }}" aria-pressed="{{ $value === 'all' ? 'true' : 'false' }}" class="min-h-11 rounded-lg border border-line px-4 text-sm font-medium hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-on-accent">{{ $label }}</button>
                @endforeach
            </div>
        </div>

        <ul data-skills class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            @foreach ($skills as $skill)
                <li data-skill-category="{{ $skill->category->value }}" data-flip-id="skill-{{ $skill->id }}">
                    <div class="panel panel-hover spotlight group flex h-full flex-col items-center gap-4 px-3 py-7 text-center font-medium" data-tilt="9">
                        <x-icon set="tech" :name="$skill->icon" class="size-11! skill-icon" />
                        {{ $skill->name }}
                    </div>
                </li>
            @endforeach
        </ul>

        @if ($profile->more_skills)
            <p class="flex items-center justify-center gap-5 text-center text-muted max-sm:before:hidden max-sm:after:hidden before:h-px before:w-full before:max-w-32 before:bg-linear-to-r before:from-transparent before:to-accent after:h-px after:w-full after:max-w-32 after:bg-linear-to-l after:from-transparent after:to-accent">
                <span class="sm:shrink-0">And more: {{ $profile->more_skills }}</span>
            </p>
        @endif
    </div>
</section>
