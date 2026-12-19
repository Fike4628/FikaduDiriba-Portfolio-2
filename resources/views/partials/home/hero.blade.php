@php
    /** The design breaks the tagline after "Into"; an edited tagline without that word simply wraps. */
    $tagline = str(e($profile->tagline))->replaceFirst(' Into ', ' Into<br>');
    $cars = [[0, '#2DD4BF', 'Front end'], [1, '#F2716B', 'Back end'], [3, '#7FA6F5', 'Database'], [4, '#FFD56B', 'API'], [5, '#C9A2F2', 'Authentication'], [6, '#A6DB7A', 'Testing'], [2, '#FF9F5A', 'Deployment']];
@endphp
<section class="rh" id="home" data-nav-section aria-labelledby="hero-title">
    <div class="rh-scene">
        <canvas data-rh-canvas role="img" aria-label="A highway interchange at night seen from above. Cars named Front end, Back end, Database, API, Authentication, Testing and Deployment drive through it."></canvas>
        <div class="rh-shade"></div>
    </div>
    <div class="rh-say">
        <div class="rh-hi rh-in" style="--d: .1s">
            @if ($profile->heroImageUrl())
                <div class="rh-photo">
                    <img src="{{ $profile->heroImageUrl() }}" alt="{{ $profile->name }}" width="84" height="84" fetchpriority="high">
                </div>
            @endif
            <p>Hello, I'm</p>
        </div>
        <h1 id="hero-title" class="rh-in" style="--d: .25s">{{ $profile->name }}.</h1>
        <p class="rh-role rh-in" style="--d: .4s">{{ $profile->title }}@if ($profile->affiliation)<span>|</span>{{ $profile->affiliation }}@endif</p>
        <p class="rh-tag rh-in" style="--d: .55s">{!! $tagline !!}</p>
        <p class="rh-text rh-in" style="--d: .7s">{{ $profile->intro }}</p>
        <div class="rh-cta rh-in" style="--d: .85s">
            <a href="#projects">View My Projects <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></a>
            <a href="{{ route('cv') }}">Download CV <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M4 20h16"></path></svg></a>
        </div>
    </div>
    <div class="rh-foot rh-in" style="--d: 1.1s">
        @if ($stats->isNotEmpty())
            <div class="rh-stats">
                @foreach ($stats as $stat)
                    <div><b>{{ $stat->value }}</b><span>{{ $stat->label }}</span></div>
                @endforeach
            </div>
        @endif
        <div class="needs-js">
            <p class="rh-hint">Pick a car and follow it</p>
            <div class="rh-cars" role="group" aria-label="Follow a car">
                @foreach ($cars as [$index, $color, $name])
                    <button type="button" aria-pressed="false" data-rh-car="{{ $index }}"><i style="background-color: {{ $color }}"></i>{{ $name }}</button>
                @endforeach
                <button type="button" data-rh-pause aria-label="Pause the traffic"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"></path></svg></button>
            </div>
        </div>
    </div>
</section>
