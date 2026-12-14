@props(['title', 'subtitle' => null])
<div {{ $attributes->class('flex flex-col gap-2') }} data-reveal>
    <h2 class="text-gradient w-fit text-3xl font-bold tracking-tight sm:text-4xl">{{ $title }}</h2>
    @if ($subtitle)
        <p class="text-lg text-muted">{{ $subtitle }}</p>
    @endif
</div>
