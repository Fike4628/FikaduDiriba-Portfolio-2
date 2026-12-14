<x-layouts.site title="About">
    <section class="wrap grid items-center gap-12 py-14 lg:grid-cols-[1.4fr_1fr] lg:py-20">
        <div class="flex flex-col gap-6">
            <h1 class="text-gradient w-fit text-4xl font-bold tracking-tight sm:text-5xl">About Me</h1>
            <p class="max-w-prose text-xl">{{ $profile->about }}</p>
            @foreach (preg_split('/\R{2,}/', (string) $profile->story, flags: PREG_SPLIT_NO_EMPTY) as $paragraph)
                <p class="prose-text">{{ $paragraph }}</p>
            @endforeach
        </div>
        @if ($profile->aboutImageUrl())
            <x-framed-photo :src="$profile->aboutImageUrl()" :alt="'Photo of '.$profile->name" />
        @endif
    </section>

    @if ($stats->isNotEmpty())
        <div class="wrap pb-16" data-reveal><x-stats :$stats /></div>
    @endif

    @if ($profile->objective)
        <section class="section bg-panel/40">
            <div class="wrap flex flex-col gap-5">
                <h2 class="text-2xl font-bold text-accent">Career objective</h2>
                <p class="max-w-4xl text-2xl leading-snug font-medium text-pretty sm:text-3xl" data-words>{{ $profile->objective }}</p>
            </div>
        </section>
    @endif

    <section class="section">
        <div class="wrap grid gap-12 lg:grid-cols-2">
            <div class="flex flex-col gap-10">
                <h2 class="text-2xl font-bold text-accent">Education and journey</h2>
                <x-timeline :$experiences />
            </div>
            <div class="panel flex h-112 flex-col overflow-hidden font-mono text-sm" data-terminal hidden>
                <p class="flex items-center gap-2 border-b border-line px-4 py-3 text-muted"><x-icon name="terminal" class="size-4!" />Ask my profile</p>
                <div class="grow overflow-y-auto px-4 pb-4 leading-relaxed" data-terminal-output role="log" tabindex="0" aria-label="Terminal output"></div>
                <div class="flex flex-wrap gap-2 border-t border-line p-3" data-terminal-shortcuts></div>
                <form class="flex items-center gap-2 border-t border-line px-4">
                    <label for="command" class="text-accent">$<span class="sr-only"> Command</span></label>
                    <input id="command" name="command" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="type help" class="min-h-12 w-full bg-transparent outline-none placeholder:text-muted">
                </form>
            </div>
        </div>
    </section>
</x-layouts.site>
