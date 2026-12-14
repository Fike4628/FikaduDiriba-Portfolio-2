@props(['experiences'])
@php
    // Milestone positions on the curve, in the drawing's own 2400 × 1390 units (cropped 150 from the top).
    $places = [[164, 256], [1422, 322], [2018, 1002], [1062, 1276]];
    $curve = 'M164 256 C600 260 1010 278 1422 322 C1800 362 2060 405 2200 490 C2296 548 2340 650 2340 740 C2340 860 2220 935 2018 1002 C1700 1108 1380 1202 1062 1276 L798 1336';
@endphp
<div {{ $attributes->class('journey') }} data-journey>
    <svg class="journey-curve" viewBox="0 0 2400 1390" fill="none" stroke-width="76" stroke-linecap="round" aria-hidden="true">
        <path class="journey-track" d="{{ $curve }}" />
        <path class="journey-line" d="{{ $curve }}" />
    </svg>
    <ol>
        @foreach ($experiences as $experience)
            <li @class(['journey-item', 'is-lower' => $loop->index >= 2]) style="--x: {{ $places[$loop->index][0] / 24 }}%; --y: {{ $places[$loop->index][1] / 13.9 }}%">
                <svg class="journey-wind" viewBox="0 0 48 100" preserveAspectRatio="none" fill="none" aria-hidden="true">
                    <path class="journey-track" d="M24 0 C46 30 46 70 24 100" vector-effect="non-scaling-stroke" />
                    <path class="journey-line" d="M24 0 C46 30 46 70 24 100" vector-effect="non-scaling-stroke" />
                </svg>
                <span class="journey-stem" aria-hidden="true"></span>
                <span class="journey-dot" aria-hidden="true"></span>
                <div class="journey-text">
                    <p class="text-lg font-bold">{{ $experience->period }}</p>
                    <h3 class="text-xl font-bold text-accent" style="--i: 1">{{ $experience->title }}</h3>
                    @if ($experience->organization)
                        <p style="--i: 2">{{ $experience->organization }}</p>
                    @endif
                    @if ($experience->description)
                        <p class="text-muted" style="--i: 3">{{ $experience->description }}</p>
                    @endif
                </div>
            </li>
        @endforeach
        @if ($experiences->count() < 4)
            <li @class(['journey-item', 'is-lower' => $experiences->count() >= 2]) style="--x: {{ $places[$experiences->count()][0] / 24 }}%; --y: {{ $places[$experiences->count()][1] / 13.9 }}%">
                <span class="journey-stem" aria-hidden="true"></span>
                <span class="journey-dot" aria-hidden="true"></span>
                <div class="journey-text">
                    <p class="text-lg font-bold">Next</p>
                    <h3 class="text-xl font-bold text-accent" style="--i: 1">Your project?</h3>
                    <p style="--i: 2"><a href="#contact" class="inline-flex min-h-11 items-center gap-2 underline decoration-accent underline-offset-4 hover:text-accent">Let's work together <x-icon name="arrow-right" class="size-4!" /></a></p>
                </div>
            </li>
        @endif
    </ol>
</div>
