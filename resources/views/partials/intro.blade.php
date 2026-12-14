<div id="intro" role="dialog" aria-modal="true" aria-label="Welcome" class="fixed inset-0 z-50 place-items-center overflow-y-auto bg-[#030707] px-5 py-8 text-center text-[#f5f0e6] [--accent:#2dd4bf] [--on-accent:#04211d] [--sky:#38cdf0]">
    <canvas data-wave class="pointer-events-none fixed inset-x-0 bottom-0 h-1/2 w-full" aria-hidden="true"></canvas>

    <div class="relative flex w-full max-w-xl flex-col items-center gap-6">
        <x-logo class="intro-rise size-28 drop-shadow-[0_0_1.5rem_#2dd4bf99] sm:size-36" />

        <div class="flex flex-col items-center gap-2">
            <p class="intro-rise text-lg text-balance sm:text-xl" style="--delay: .1s" data-intro-welcome>Welcome! I'm {{ $profile->name }}</p>
            <p class="text-7xl leading-none font-bold tracking-tight sm:text-8xl">
                <span class="sr-only">{{ $profile->firstName() }}</span>
                <span aria-hidden="true">@foreach (mb_str_split($profile->firstName()) as $index => $letter)<span class="intro-letter" style="--i: {{ $index }}">{{ $letter }}</span>@endforeach</span>
            </p>
            <p class="intro-rise text-gradient text-xl font-bold sm:text-3xl" style="--delay: .5s">{{ $profile->tagline }}</p>
        </div>

        <ul class="flex w-full justify-center gap-5 sm:gap-9" aria-label="Technologies">
            @foreach (['HTML' => 'html5', 'Tailwind' => 'tailwindcss', 'JavaScript' => 'javascript', 'Laravel' => 'laravel', 'MySQL' => 'mysql'] as $label => $icon)
                <li class="intro-rise flex flex-col items-center gap-2 text-sm" style="--delay: {{ .5 + $loop->index * .22 }}s"><x-icon set="tech" :name="$icon" class="size-9!" />{{ $label }}</li>
            @endforeach
        </ul>

        <div class="h-1 w-full max-w-md overflow-hidden rounded-full bg-white/10" aria-hidden="true">
            <div class="intro-progress h-full bg-linear-to-r from-accent to-sky"></div>
        </div>

        <div class="flex flex-col items-center gap-2">
            <a href="{{ route('home', ['intro' => 0]) }}" data-intro-enter class="button button-solid px-8! py-3! text-lg shadow-[0_0_2rem_#2dd4bf66]">Explore My Portfolio <x-icon name="arrow-right" class="icon-nudge" /></a>
            <a href="{{ route('home', ['intro' => 0]) }}" data-intro-skip class="flex min-h-11 items-center px-4 text-accent hover:underline">Skip Intro</a>
        </div>
    </div>
</div>
