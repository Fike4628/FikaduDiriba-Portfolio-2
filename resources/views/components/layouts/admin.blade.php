@props(['title'])
@php
    use App\Enums\ContentType;

    $items = [
        ['Dashboard', route('admin.dashboard'), request()->routeIs('admin.dashboard'), 'monitor-smartphone'],
        ['Profile', route('admin.profile.edit'), request()->routeIs('admin.profile.*'), 'user'],
        ...array_map(fn (ContentType $type) => [$type->label(), route('admin.content.index', $type), request()->route('type') === $type, $type->icon()], ContentType::cases()),
        ['Messages', route('admin.messages.index'), request()->routeIs('admin.messages.*'), 'inbox'],
    ];
@endphp
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" data-theme="dark">
<head>
    <x-layouts.head :title="$title.' | Admin'" />
    <meta name="robots" content="noindex">
</head>
<body class="font-sans leading-relaxed antialiased lg:grid lg:min-h-screen lg:grid-cols-[15rem_1fr]">
    <aside class="flex flex-col gap-4 border-line bg-panel p-4 max-lg:border-b lg:border-r">
        <div class="flex items-center justify-between">
            <a href="{{ route('home') }}" class="flex min-h-11 items-center gap-3 font-bold"><x-logo class="size-9" />View site</a>
            <button type="button" data-theme-toggle class="needs-js grid size-11 place-items-center rounded-lg hover:text-accent" aria-label="Switch theme"><x-icon name="moon" class="light:hidden!" /><x-icon name="sun" class="hidden! light:inline-block!" /></button>
        </div>
        <nav aria-label="Admin" class="relative flex gap-1 max-lg:overflow-x-auto lg:flex-col">
            @foreach ($items as [$label, $url, $isCurrent, $icon])
                <a href="{{ $url }}" @if ($isCurrent) aria-current="page" @endif class="flex min-h-11 shrink-0 items-center gap-3 rounded-lg px-3 hover:bg-raised aria-[current]:bg-accent/15 aria-[current]:text-accent">
                    <x-icon :name="$icon" />{{ $label }}
                    @if ($label === 'Messages' && $unreadMessages > 0)
                        <span class="ml-auto rounded-full bg-accent px-2 text-sm font-bold text-on-accent">{{ $unreadMessages }}<span class="sr-only"> unread</span></span>
                    @endif
                </a>
            @endforeach
        </nav>
        <form action="{{ route('logout') }}" method="POST" class="lg:mt-auto">
            @csrf
            <button type="submit" class="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 hover:bg-raised"><x-icon name="log-out" />Sign out</button>
        </form>
    </aside>
    <main class="flex min-w-0 flex-col gap-6 p-5 lg:p-10">
        @if (session('status'))
            <p role="status" class="rounded-lg border border-accent bg-accent/10 px-4 py-3">{{ session('status') }}</p>
        @endif
        <div class="flex flex-wrap items-center justify-between gap-4">
            <h1 class="text-3xl font-bold">{{ $title }}</h1>
            {{ $actions ?? '' }}
        </div>
        {{ $slot }}
    </main>
</body>
</html>
