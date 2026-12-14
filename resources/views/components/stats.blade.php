@props(['stats'])
<dl {{ $attributes->class('panel grid grid-cols-2 gap-y-6 bg-panel/90! px-4 py-6 backdrop-blur sm:flex sm:justify-around') }}>
    @foreach ($stats as $stat)
        <div class="flex flex-col-reverse items-center text-center sm:items-start sm:text-left">
            <dt class="text-muted">{{ $stat->label }}</dt>
            <dd class="text-3xl font-bold text-accent tabular-nums" data-counter>{{ $stat->value }}</dd>
        </div>
    @endforeach
</dl>
