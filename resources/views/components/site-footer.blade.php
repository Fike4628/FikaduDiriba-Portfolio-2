@php
    $onHome = request()->routeIs('home');
    $homeUrl = $onHome ? '' : route('home');
    $pages = ['About' => $homeUrl.'#about', 'Skills' => $homeUrl.'#skills', 'Projects' => $homeUrl.'#projects', 'Experience' => $homeUrl.'#experience', 'Resume' => route('resume'), 'Contact' => $homeUrl.'#contact'];
    $services = ['Full-stack development', 'API integration', 'Database design', 'UI/UX', 'Technical support'];
    $connect = $socialLinks->whereIn('platform', ['GitHub', 'LinkedIn'])->whereNotNull('url');
@endphp
{{-- The end of every page. The name is drawn by resources/js/page-end.ts. --}}
<footer class="ft no-print">
    <div class="ft-wrap">
        <div class="ft-top">
            <div class="ft-intro"><h2>Have a project in mind?</h2><div class="ft-go"><a href="{{ $homeUrl }}#contact">Hire Me</a><a href="{{ route('cv') }}" download>Download CV</a></div>
                <p class="ft-local">I work with people anywhere in the world.<br>My local time is <span class="ft-time">UTC+3</span>, Ethiopia (UTC+3).</p></div>
            <nav aria-label="Footer pages"><h3>Pages</h3><ul>@foreach ($pages as $label => $url)<li><a href="{{ $url }}">{{ $label }}</a></li>@endforeach</ul></nav>
            <nav aria-label="Footer services"><h3>Services</h3><ul>@foreach ($services as $label)<li><a href="{{ $homeUrl }}#services">{{ $label }}</a></li>@endforeach</ul></nav>
            <nav aria-label="Social links"><h3>Connect</h3><ul>@foreach ($connect as $socialLink)<li><a href="{{ $socialLink->url }}" target="_blank" rel="noopener me">{{ $socialLink->platform }}</a></li>@endforeach @if ($profile->email)<li><a href="mailto:{{ $profile->email }}">Email</a></li>@endif</ul></nav>
        </div>
    </div>
    <div class="ft-name"><canvas role="img" aria-label="{{ $profile->name }}, written with glowing strings of light"></canvas></div>
    <p class="ft-hint needs-js">Move across my name, then click it.</p>
    <div class="ft-wrap"><div class="ft-end"><span>© {{ now()->year }} {{ $profile->name }}. All rights reserved.</span><span class="ft-links"><a href="#{{ $onHome ? 'home' : 'main' }}">Back to top <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V5M5 11l7-7 7 7"></path></svg></a></span></div>
    </div>
</footer>
