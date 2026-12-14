@php
    $categories = $skills->pluck('category')->unique()->values();
    $categoryIcons = ['frontend' => 'code-xml', 'backend' => 'server', 'database' => 'database', 'tools' => 'terminal'];
@endphp
<section id="skills" data-nav-section data-pause-offscreen class="section overflow-clip">
    <canvas data-stars class="pointer-events-none absolute inset-0 size-full text-ink" aria-hidden="true"></canvas>

    <div class="wrap relative flex flex-col gap-10">
        <div class="flex flex-wrap items-end justify-between gap-6">
            <x-section-heading title="My Skills" subtitle="Technologies & Tools I Work With" />
            <div class="needs-js flex flex-wrap gap-2" role="group" aria-label="Filter skills">
                <button type="button" data-skill-filter="all" aria-pressed="true" class="skill-filter">
                    <x-icon name="layers" class="size-4!" />
                    All
                </button>
                @foreach ($categories as $category)
                    <button type="button" data-skill-filter="{{ $category->value }}" aria-pressed="false" class="skill-filter" style="--turn: {{ $loop->index }}">
                        <x-icon :name="$categoryIcons[$category->value]" class="size-4!" />
                        {{ $category->label() }}
                    </button>
                @endforeach
            </div>
        </div>

        <ul data-skills class="skills">
            @foreach ($skills as $skill)
                <li data-skill-category="{{ $skill->category->value }}" data-flip-id="skill-{{ $skill->id }}">
                    <div class="skill" style="--turn: {{ $categories->search($skill->category) }}; --i: {{ $loop->index }}">
                        <div class="skill-card spotlight group" data-tilt="7">
                            <span class="skill-glow" aria-hidden="true"></span>
                            <span class="skill-scan" aria-hidden="true"></span>
                            <span class="skill-edge" aria-hidden="true"></span>
                            <span class="skill-corners" aria-hidden="true"></span>
                            <span class="skill-number" aria-hidden="true">{{ sprintf('%02d', $loop->iteration) }}</span>
                            <p class="skill-text">
                                <span class="font-bold">{{ $skill->name }}</span>
                                <span class="text-muted">{{ $skill->category->label() }}</span>
                            </p>
                            <span class="skill-float"><x-icon set="tech" :name="$skill->icon" class="skill-icon" /></span>
                        </div>
                        <span class="skill-ladder" aria-hidden="true"></span>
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
