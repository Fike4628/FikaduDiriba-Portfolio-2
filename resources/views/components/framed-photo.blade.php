@props(['src', 'alt'])
<div {{ $attributes->class('relative mx-auto w-full max-w-sm px-6 py-6') }}>
    <span data-parallax="35" class="dot-grid absolute top-8 -left-2 h-24 w-8" aria-hidden="true"></span>
    <span data-parallax="45" class="dot-grid absolute -bottom-1 -left-4 h-16 w-16" aria-hidden="true"></span>
    <span data-frame data-parallax="3" class="absolute top-16 right-2 bottom-1 w-2/5 rounded-br-3xl border-r-4 border-b-4 border-sky" aria-hidden="true"></span>
    <span data-frame data-parallax="-4" class="absolute bottom-0 left-1 h-2/5 w-1/2 rounded-l-3xl rounded-br-3xl border-b-4 border-l-4 border-accent" aria-hidden="true"></span>
    <div class="relative aspect-6/7 overflow-hidden rounded-2xl border-2 border-accent" data-media>
        <div class="size-full" data-media-inner>
            <img src="{{ $src }}" alt="{{ $alt }}" width="507" height="591" loading="lazy" class="size-full object-cover">
        </div>
    </div>
</div>
