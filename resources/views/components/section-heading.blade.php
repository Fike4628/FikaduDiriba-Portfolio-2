@props(['title', 'subtitle' => null])
<div {{ $attributes->class('flex flex-col gap-2') }} data-reveal>
    <h2 class="section-title">{{ $title }}</h2>
    @if ($subtitle)
        <p class="section-sub">{{ $subtitle }}</p>
    @endif
</div>
