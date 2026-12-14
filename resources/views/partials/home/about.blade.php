<section id="about" data-nav-section class="section bg-panel/40">
    <div class="wrap grid items-center gap-12 lg:grid-cols-[1.3fr_1fr]">
        <div class="flex flex-col items-start gap-6">
            <x-section-heading title="About Me" />
            <h3 class="text-3xl font-bold sm:text-4xl" data-reveal>Who Am I?</h3>
            <p class="prose-text text-lg" data-words>{{ $profile->about }}</p>
            <ul class="grid gap-3" data-reveal-children data-highlights>
                @foreach ($profile->highlights as $highlight)
                    <li class="flex items-center gap-3">
                        <span class="grid size-6 shrink-0 place-items-center rounded-full bg-accent text-on-accent"><x-icon name="check" class="size-4!" /></span>
                        {{ $highlight }}
                    </li>
                @endforeach
            </ul>
            <div class="flex flex-col items-start gap-4" data-reveal>
                <a href="{{ route('about') }}" class="button button-solid">Learn More About Me <x-icon name="arrow-right" class="icon-nudge" /></a>
                @if ($profile->story_url)
                    <a href="{{ $profile->story_url }}" target="_blank" rel="noopener" class="button button-outline">Read My Story <x-icon name="external-link" /></a>
                @endif
            </div>
        </div>
        @if ($profile->aboutImageUrl())
            <x-framed-photo :src="$profile->aboutImageUrl()" :alt="'Photo of '.$profile->name" />
        @endif
    </div>
</section>
