@props(['experiences'])
<ol {{ $attributes->class('relative flex flex-col gap-10 pl-10') }} data-timeline>
    <span class="timeline-line absolute inset-y-2 left-[0.6875rem] w-0.5 bg-linear-to-b from-accent to-sky" aria-hidden="true"></span>
    @foreach ($experiences as $experience)
        <li class="relative" data-reveal>
            <span class="timeline-dot absolute top-1.5 -left-[2.1875rem] size-3 rounded-full bg-accent" aria-hidden="true"></span>
            <p class="font-bold">{{ $experience->period }}</p>
            <h3 class="text-xl font-bold text-accent">{{ $experience->title }}</h3>
            @if ($experience->organization)
                <p>{{ $experience->organization }}</p>
            @endif
            @if ($experience->description)
                <p class="prose-text mt-1">{{ $experience->description }}</p>
            @endif
        </li>
    @endforeach
</ol>
