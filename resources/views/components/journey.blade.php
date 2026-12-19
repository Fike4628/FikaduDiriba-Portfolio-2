@props(['experiences'])
@php
    // Desktop: one gentle wave across the top, in the drawing's own 2400 × 220 units. Each milestone sits on the
    // wave at the start of its column, and its text hangs below. --x is a percentage of the width, --y of the height.
    $places = [[60, 150], [660, 70], [1260, 150], [1860, 70]];
    $curve = 'M60 150 C360 150 360 70 660 70 C960 70 960 150 1260 150 C1560 150 1560 70 1860 70 C2100 70 2220 110 2340 110';
    $placeStyle = fn (int $index): string => '--x: '.($places[$index][0] / 24).'%; --y: '.round($places[$index][1] / 2.2, 2);
    // A description written on several lines is shown as a list of points.
    $points = fn (?string $text): array => array_values(array_filter(array_map('trim', preg_split('/\R/', (string) $text))));
@endphp
<div {{ $attributes->class('journey') }} data-journey>
    <svg class="journey-curve" viewBox="0 0 2400 220" fill="none" stroke-width="76" stroke-linecap="round" aria-hidden="true">
        <path class="journey-track" d="{{ $curve }}" />
        <path class="journey-line" d="{{ $curve }}" />
    </svg>
    <ol>
        @foreach ($experiences as $experience)
            <li class="journey-item" style="{{ $placeStyle($loop->index) }}">
                <svg class="journey-wind" viewBox="0 0 48 100" preserveAspectRatio="none" fill="none" aria-hidden="true">
                    <path class="journey-track" d="M24 0 C46 30 46 70 24 100" vector-effect="non-scaling-stroke" />
                    <path class="journey-line" d="M24 0 C46 30 46 70 24 100" vector-effect="non-scaling-stroke" />
                </svg>
                <span class="journey-stem" aria-hidden="true"></span>
                <span class="journey-dot" aria-hidden="true"></span>
                <div class="journey-text">
                    <p class="font-bold">{{ $experience->period }}</p>
                    <h3 class="text-lg leading-snug font-bold text-accent" style="--i: 1">{{ $experience->title }}</h3>
                    @if ($experience->organization)
                        <p class="font-medium" style="--i: 2">{{ $experience->organization }}</p>
                    @endif
                    @if (count($points($experience->description)) > 1)
                        <ul class="journey-points" style="--i: 3">
                            @foreach ($points($experience->description) as $point)
                                <li>{{ $point }}</li>
                            @endforeach
                        </ul>
                    @elseif ($experience->description)
                        <p class="text-sm text-muted" style="--i: 3">{{ $experience->description }}</p>
                    @endif
                </div>
            </li>
        @endforeach
        @if ($experiences->count() < 4)
            <li class="journey-item" style="{{ $placeStyle($experiences->count()) }}">
                <span class="journey-stem" aria-hidden="true"></span>
                <span class="journey-dot" aria-hidden="true"></span>
                <div class="journey-text">
                    <p class="font-bold">Next</p>
                    <h3 class="text-lg leading-snug font-bold text-accent" style="--i: 1">Your project?</h3>
                    <p style="--i: 2"><a href="#contact" class="inline-flex min-h-11 items-center gap-2 underline decoration-accent underline-offset-4 hover:text-accent">Let's work together <x-icon name="arrow-right" class="size-4!" /></a></p>
                </div>
            </li>
        @endif
    </ol>
</div>
