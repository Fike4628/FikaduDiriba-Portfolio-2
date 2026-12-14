@props(['title' => null, 'description' => null, 'intro' => null])
@php
    $sections = ['Home' => 'home', 'About' => 'about', 'Skills' => 'skills', 'Projects' => 'projects', 'Experience' => 'experience', 'Services' => 'services'];
    $homeUrl = request()->routeIs('home') ? '' : route('home');
@endphp
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" data-theme="dark" @if ($intro) data-has-intro @endif>
<head>
    <x-layouts.head
        :title="$title ? $title.' | '.$profile->name : $profile->name.' | '.$profile->title"
        :description="$description ?? $profile->intro"
    />
</head>
<body class="font-sans text-base leading-relaxed antialiased">
    {{ $intro }}

    <div id="site">
        <a href="#main" class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:text-on-accent">Skip to content</a>

        <header class="no-print sticky top-0 z-40 border-b border-line bg-page/90 backdrop-blur">
            <div class="site-header-row wrap flex h-16 items-center gap-2">
                <a href="{{ $homeUrl }}#home" class="mr-auto flex min-h-11 items-center gap-3 font-bold tracking-wide">
                    <x-logo class="size-10" />
                    <span>{{ Str::upper($profile->firstName()) }}<span class="text-accent">.</span></span>
                </a>

                <nav id="site-menu" aria-label="Main" class="inset-x-0 top-full flex-col border-b border-line bg-page px-5 py-3 max-lg:absolute max-lg:hidden lg:flex lg:flex-row lg:border-0 lg:bg-transparent lg:p-0 max-lg:[&:not(.max-lg\:hidden)]:flex">
                    @foreach ($sections as $label => $id)
                        <a href="{{ $homeUrl }}#{{ $id }}" class="nav-link" data-section="{{ $id }}"
                            @if (request()->routeIs($id, $id.'.*') && $id !== 'home') aria-current="page" @endif>{{ $label }}</a>
                    @endforeach
                    <a href="{{ route('resume') }}" data-section="resume" class="nav-link" @if (request()->routeIs('resume')) aria-current="page" @endif>Resume</a>
                    <a href="{{ $homeUrl }}#contact" class="nav-link" data-section="contact">Contact</a>
                </nav>

                <button type="button" data-theme-toggle class="needs-js grid size-11 place-items-center rounded-lg hover:text-accent" aria-label="Switch theme">
                    <x-icon name="moon" class="light:hidden!" />
                    <x-icon name="sun" class="hidden! light:inline-block!" />
                </button>
                <a href="{{ $homeUrl }}#contact" class="button button-solid max-sm:hidden">Hire Me</a>
                <button type="button" data-menu-toggle aria-controls="site-menu" aria-expanded="false" aria-label="Menu" class="needs-js group grid size-11 place-items-center rounded-lg lg:hidden!">
                    <x-icon name="menu" class="size-6! group-aria-expanded:hidden!" />
                    <x-icon name="x" class="hidden! size-6! group-aria-expanded:inline-block!" />
                </button>
            </div>
            <span class="read-progress" aria-hidden="true"></span>
        </header>

        <main id="main" tabindex="-1" class="outline-none">
            {{ $slot }}
        </main>

        <footer class="no-print border-t border-line bg-panel">
            <div class="wrap flex flex-col gap-8 py-10" data-footer>
                <div class="flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
                    <a href="{{ $homeUrl }}#home" class="flex min-h-11 items-center gap-2 text-lg font-bold tracking-wide">
                        <x-logo :ring="false" class="size-9 text-accent" />{{ Str::upper($profile->firstName()) }}.
                    </a>
                    <p class="text-accent">{{ $profile->tagline }}</p>
                    <a href="#main" class="button button-outline back-to-top">Back to Top <x-icon name="arrow-up" class="size-4!" /></a>
                </div>
                <div class="flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
                <nav aria-label="Footer" class="flex flex-wrap gap-x-6">
                    @foreach ($sections as $label => $id)
                        <a href="{{ $homeUrl }}#{{ $id }}" class="footer-link">{{ $label }}</a>
                    @endforeach
                    <a href="{{ route('resume') }}" class="footer-link">Resume</a>
                    <a href="{{ $homeUrl }}#contact" class="footer-link">Contact</a>
                </nav>
                <x-social-links />
                </div>
                <div class="flex flex-wrap items-center justify-between gap-4 text-sm text-muted">
                    <p>© {{ now()->year }} {{ $profile->name }}. All rights reserved.</p>
                    <a href="{{ route('home', ['intro' => 1]) }}" class="needs-js footer-link">Replay intro</a>
                </div>
            </div>
        </footer>
    </div>
</body>
</html>
