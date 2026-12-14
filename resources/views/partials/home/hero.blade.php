<section id="home" data-nav-section aria-labelledby="hero-title" class="relative isolate overflow-hidden pt-6 pb-16 lg:pt-10">
    <div class="wrap relative grid items-center gap-x-10 gap-y-8 lg:grid-cols-[1.1fr_1fr]">
        <div class="flex flex-col items-start gap-5 lg:pb-14">
            <h1 id="hero-title" class="font-bold tracking-tight">
                <span class="hero-line text-3xl sm:text-4xl"><span>Hello, I'm</span></span>
                <span class="hero-line text-5xl leading-tight sm:text-6xl" style="--delay: .12s"><span>{{ $profile->name }}<span class="text-accent">.</span></span></span>
            </h1>
            <p class="hero-rise flex flex-wrap items-center gap-x-3 text-lg" style="--delay: .35s">
                <span class="text-accent">{{ $profile->title }}</span>
                @if ($profile->affiliation)
                    <span class="h-4 w-px bg-muted max-sm:hidden" aria-hidden="true"></span>
                    <span>{{ $profile->affiliation }}</span>
                @endif
            </p>
            <p class="hero-wipe text-gradient max-w-md text-4xl leading-tight font-bold text-balance sm:text-5xl" style="--delay: .45s">{{ $profile->tagline }}</p>
            <p class="hero-rise max-w-lg text-lg text-muted" style="--delay: .75s">{{ $profile->intro }}</p>
            <div class="hero-rise flex flex-wrap gap-4 pt-2" style="--delay: .9s">
                <a href="#projects" class="button button-solid">View My Projects <x-icon name="arrow-right" class="icon-nudge" /></a>
                <a href="{{ route('cv') }}" class="button button-outline">Download CV <x-icon name="download" /></a>
            </div>
        </div>

        @if ($profile->heroImageUrl())
            <div class="hero-portrait-in relative mx-auto w-full max-w-136 lg:self-end">
                <span class="hero-glow absolute inset-[6%] rounded-full" aria-hidden="true"></span>
                <span class="hero-spark absolute top-[12%] left-[6%]" aria-hidden="true"></span>
                <span class="hero-spark absolute top-[30%] right-[3%]" style="--delay: 1.6s" aria-hidden="true"></span>
                <div class="relative" data-depth="10">
                    <img src="{{ $profile->heroImageUrl() }}" alt="Portrait of {{ $profile->name }}" width="835" height="838" fetchpriority="high" class="hero-portrait hero-float relative aspect-square w-full object-cover">
                </div>
            </div>
        @endif
    </div>

    @if ($stats->isNotEmpty())
        <div class="wrap relative lg:-mt-6">
            <x-stats :$stats class="hero-rise" style="--delay: 1s" />
        </div>
    @endif

    {{-- Last in the markup: it hangs from the bottom edge, which is only final once the content above has loaded. --}}
    <canvas data-wave data-depth="18" class="-z-10 pointer-events-none absolute inset-x-0 -bottom-5 h-3/5 w-full scale-x-105 opacity-50 light:opacity-35" aria-hidden="true"></canvas>
</section>
