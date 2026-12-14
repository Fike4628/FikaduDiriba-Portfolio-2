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
    // Runs before first paint so neither the theme nor the intro flashes.
    (function (root) {
        root.classList.add('js');
        var stored = {};
        try {
            stored = { theme: localStorage.getItem('theme'), seen: localStorage.getItem('intro-seen') };
        } catch (error) {}
        if (stored.theme === 'light' || stored.theme === 'dark') root.dataset.theme = stored.theme;
        var wanted = new URLSearchParams(location.search).get('intro');
        if (root.hasAttribute('data-has-intro') && (wanted === '1' || (wanted === null && !stored.seen && !location.hash))) {
            root.classList.add('show-intro');
        }
    })(document.documentElement);
</script>
@fonts
@vite(['resources/css/app.css', 'resources/js/app.ts'])
