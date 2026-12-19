@php
    $scenarios = ['login-success' => 'Login: success', 'wrong-password' => 'Login: wrong password', 'invalid-input' => 'Login: invalid input', 'registration' => 'Registration', 'api' => 'REST API + authorization'];
    $legend = ['http' => 'HTTP request / response', 'sql' => 'SQL query / result', 'inside' => 'Inside Laravel', 'success' => 'Success', 'error' => 'Error'];

    // Each box: zone, name, subtitle.
    $nodes = [
        'browser' => ['frontend', 'Browser UI', 'HTML · Tailwind CSS'],
        'javascript' => ['frontend', 'JavaScript', 'Form submit · fetch()'],
        'routes' => ['backend', 'Routes', 'web.php · api.php'],
        'middleware' => ['backend', 'Middleware', 'Session · CSRF · auth'],
        'validation' => ['backend', 'Validation', 'Form Request rules'],
        'auth' => ['backend', 'Auth & Policies', 'Guards · Gates'],
        'eloquent' => ['backend', 'Eloquent Model', 'Query Builder'],
        'controller' => ['backend', 'Controller', 'Business logic'],
        'mysql' => ['database', 'MySQL', 'users · projects'],
    ];

    // Zones and boxes are x, y, width and height in the units of each drawing.
    $diagrams = [
        'wide' => [
            'class' => 'hidden md:block', 'size' => [980, 484], 'stamp' => [873, 468],
            'zones' => ['frontend' => ['Frontend', 1, 1, 242, 482], 'backend' => ['Backend · Laravel API', 293, 1, 454, 482], 'database' => ['Database · MySQL', 767, 1, 212, 482]],
            'boxes' => [
                'browser' => [22, 74, 200, 90], 'javascript' => [22, 316, 200, 90],
                'routes' => [314, 54, 180, 76], 'auth' => [546, 54, 180, 76],
                'middleware' => [314, 205, 180, 76], 'eloquent' => [546, 205, 180, 76],
                'validation' => [314, 356, 180, 76], 'controller' => [546, 356, 180, 76],
                'mysql' => [788, 144, 170, 200],
            ],
            'edges' => [
                'browser-javascript' => 'M122 164V316', 'javascript-routes' => 'M168 316L364 130', 'routes-middleware' => 'M404 130V205',
                'middleware-auth' => 'M464 205L576 130', 'auth-eloquent' => 'M636 130V205', 'middleware-validation' => 'M404 281V356',
                'validation-eloquent' => 'M464 356L576 281', 'eloquent-mysql' => 'M726 243H788', 'validation-controller' => 'M494 394H546',
                'eloquent-controller' => 'M636 281V356', 'auth-controller' => 'M686 130C776 206 776 280 686 356',
                'controller-javascript' => 'M556 432Q380 526 188 406', 'validation-javascript' => 'M314 384L222 373',
            ],
        ],
        'narrow' => [
            'class' => 'md:hidden', 'size' => [360, 632], 'stamp' => [180, 619],
            'zones' => ['frontend' => ['Frontend', 1, 1, 358, 114], 'backend' => ['Backend · Laravel API', 1, 141, 358, 334], 'database' => ['Database · MySQL', 1, 501, 358, 130]],
            'boxes' => [
                'browser' => [12, 36, 158, 66], 'javascript' => [190, 36, 158, 66],
                'routes' => [18, 176, 152, 66], 'auth' => [190, 176, 152, 66],
                'middleware' => [18, 282, 152, 66], 'controller' => [190, 282, 152, 66],
                'validation' => [18, 388, 152, 66], 'eloquent' => [190, 388, 152, 66],
                'mysql' => [104, 536, 152, 66],
            ],
            'edges' => [
                'browser-javascript' => 'M170 69H190', 'javascript-routes' => 'M236 102L120 176', 'routes-middleware' => 'M94 242V282',
                'middleware-auth' => 'M146 282L214 242', 'auth-eloquent' => 'M342 222C356 290 356 340 342 408', 'middleware-validation' => 'M94 348V388',
                'validation-eloquent' => 'M170 421H190', 'eloquent-mysql' => 'M266 454L206 536', 'validation-controller' => 'M146 388L214 348',
                'eloquent-controller' => 'M266 388V348', 'auth-controller' => 'M266 242V282',
                'controller-javascript' => 'M342 300C358 240 358 160 334 102', 'validation-javascript' => 'M18 408C0 300 0 130 206 102',
            ],
        ],
    ];
@endphp
<section id="architecture" data-nav-section class="section overflow-hidden" data-architecture data-tone="http">
    <canvas data-globe class="pointer-events-none absolute top-0 left-1/2 h-112 w-full max-w-4xl -translate-x-1/2 opacity-40" aria-hidden="true"></canvas>

    <div class="wrap relative flex max-w-360! flex-col gap-8">
        <div class="flex w-full max-w-300 flex-wrap items-end justify-between gap-x-8 gap-y-5 self-center">
            <x-section-heading title="How a Full-Stack Request Really Works" subtitle="How Everything Connects" />
            <p class="arch-notice">
                <svg viewBox="0 0 24 24" class="size-5 flex-none" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M12 7v6M12 16.5v.01" /></svg>
                Educational simulation · runs in your browser · no live server connection
            </p>
        </div>

        <div class="needs-js flex w-fit flex-wrap gap-1 rounded-xl border border-line bg-panel p-1.5" role="group" aria-label="Choose a request">
            @foreach ($scenarios as $value => $label)
                <button type="button" data-scenario="{{ $value }}" aria-pressed="{{ $loop->first ? 'true' : 'false' }}" class="min-h-11 rounded-lg px-4 text-sm font-medium text-muted transition-colors hover:text-ink aria-pressed:bg-accent aria-pressed:text-on-accent">{{ $label }}</button>
            @endforeach
        </div>

        <div class="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem] xl:gap-8">
            <div class="flex flex-col gap-6" data-reveal>
                @foreach ($diagrams as $name => ['class' => $class, 'size' => [$width, $height], 'stamp' => [$stampX, $stampY], 'zones' => $zones, 'boxes' => $boxes, 'edges' => $edges])
                    <svg data-diagram="{{ $name }}" viewBox="0 0 {{ $width }} {{ $height }}" class="arch-diagram w-full {{ $class }}" aria-hidden="true">
                        @foreach ($zones as $zone => [$label, $x, $y, $w, $h])
                            <g class="arch-zone arch-{{ $zone }}">
                                <rect x="{{ $x }}" y="{{ $y }}" width="{{ $w }}" height="{{ $h }}" rx="16" />
                                <text x="{{ $x + $w / 2 }}" y="{{ $y + 24 }}" text-anchor="middle">{{ Str::upper($label) }}</text>
                            </g>
                        @endforeach
                        @foreach ($edges as $edge => $path)
                            <g class="arch-edge" data-edge="{{ $edge }}"><path d="{{ $path }}" /><circle r="2.5" cx="-9" /><circle r="2.5" cx="-9" /></g>
                        @endforeach
                        @foreach ($boxes as $node => [$x, $y, $w, $h])
                            <g class="arch-box arch-{{ $nodes[$node][0] }}" data-node="{{ $node }}">
                                <rect x="{{ $x }}" y="{{ $y }}" width="{{ $w }}" height="{{ $h }}" rx="12" />
                                <circle cx="{{ $x + 17 }}" cy="{{ $y + $h / 2 - 9 }}" r="4" />
                                <text class="arch-name" x="{{ $x + 28 }}" y="{{ $y + $h / 2 - 4 }}">{{ $nodes[$node][1] }}</text>
                                <text class="arch-sub" x="{{ $x + 13 }}" y="{{ $y + $h / 2 + 17 }}">{{ $nodes[$node][2] }}</text>
                            </g>
                        @endforeach
                        <text class="arch-stamp" x="{{ $stampX }}" y="{{ $stampY }}" text-anchor="middle">SIMULATION · NO LIVE SERVER</text>
                        <g class="arch-packet"><rect y="-12" height="24" rx="7" /><text text-anchor="middle" y="4.5"></text></g>
                    </svg>
                @endforeach

                <ul class="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
                    @foreach ($legend as $tone => $label)
                        <li class="flex items-center gap-2" data-tone="{{ $tone }}"><span class="arch-swatch" aria-hidden="true"></span>{{ $label }}</li>
                    @endforeach
                </ul>
            </div>

            <div class="needs-js flex flex-col gap-4">
                <div class="panel flex h-120 flex-col gap-3 p-5 md:h-96">
                    <p class="text-sm text-muted" data-arch="summary"></p>
                    <div data-arch="detail" aria-live="polite" class="flex flex-col gap-2 border-t border-line pt-3">
                        <p class="text-sm font-medium text-muted" data-arch="counter"></p>
                        <h3 class="arch-title text-xl font-bold" data-arch="title"></h3>
                        <p class="text-muted" data-arch="text"></p>
                    </div>
                    <pre class="mt-auto max-h-44 overflow-auto rounded-lg border border-line bg-page p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap" tabindex="0" aria-label="Code for this step"><code class="wrap-anywhere" data-arch="code"></code></pre>
                </div>
                <div class="arch-progress" data-arch="progress" aria-hidden="true"></div>
                <div class="grid grid-cols-3 gap-2">
                    <button type="button" class="button button-solid group px-2!" data-arch="play" data-playing="false">
                        <x-icon name="play" class="group-data-[playing=true]:hidden!" /><x-icon name="pause" class="hidden! group-data-[playing=true]:inline-block!" />
                        <span data-arch="play-label">Play</span>
                    </button>
                    <button type="button" class="button button-outline px-2!" data-arch="next">Next<x-icon name="arrow-right" /></button>
                    <button type="button" class="button button-outline px-2!" data-arch="restart"><x-icon name="rotate-ccw" />Restart</button>
                </div>
                <p class="text-center text-sm text-muted">Plays on its own, again and again. Pause it anytime.</p>
            </div>
        </div>

        <noscript>
            <ol class="prose-text list-decimal space-y-2 pl-5">
                <li>The visitor submits a login form in the browser.</li>
                <li>The browser sends an HTTP request, <code>POST /login</code>, to Laravel.</li>
                <li>Laravel checks the CSRF token, picks the route and validates the input.</li>
                <li>Laravel looks up the user in MySQL with a parameterized SQL query.</li>
                <li>MySQL returns the matching row, and Laravel compares the password with the stored hash.</li>
                <li>Laravel answers with 200 if it matches or 422 if it does not, and the page shows the result.</li>
            </ol>
        </noscript>

        <p class="mx-auto flex flex-wrap justify-center gap-x-4 rounded-2xl border border-accent px-8 py-3 font-medium">
            <span>Secure</span><span class="text-accent" aria-hidden="true">•</span><span>Scalable</span><span class="text-accent" aria-hidden="true">•</span><span>High Performance</span>
        </p>
    </div>
</section>
