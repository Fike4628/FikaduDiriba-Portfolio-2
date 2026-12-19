@props(['title', 'description' => null])
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{{ $title }}</title>
<meta name="theme-color" content="#0b1213">
<link rel="icon" href="{{ asset('favicon.svg') }}" type="image/svg+xml">
@if ($description)
    <meta name="description" content="{{ $description }}">
    <meta property="og:type" content="website">
    <meta property="og:title" content="{{ $title }}">
    <meta property="og:description" content="{{ $description }}">
    <meta property="og:url" content="{{ url()->current() }}">
@endif
<script>
    // Runs before first paint so the theme does not flash.
    (function (root) {
        root.classList.add('js');
        var stored = {};
        try {
            stored = { theme: localStorage.getItem('theme') };
        } catch (error) {}
        if (stored.theme === 'light' || stored.theme === 'dark') root.dataset.theme = stored.theme;
    })(document.documentElement);
</script>
@fonts
@vite(['resources/css/app.css', 'resources/js/app.ts'])
