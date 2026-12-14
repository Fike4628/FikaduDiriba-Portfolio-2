@php
    $tiers = [
        'frontend' => ['Frontend', 'laptop', 'HTML, Tailwind CSS, JavaScript', ['form' => 'Form', 'javascript' => 'JavaScript']],
        'api' => ['API', 'network', 'REST endpoints in Laravel', ['routes' => 'Routes & middleware', 'json' => 'JSON responses']],
        'backend' => ['Backend', 'server', 'Laravel business logic', ['validation' => 'Validation', 'controller' => 'Controller', 'auth' => 'Auth']],
        'database' => ['Database', 'database', 'MySQL', ['query' => 'SQL query', 'storage' => 'Stored rows']],
    ];
    $scenarios = ['login' => 'Login', 'login-error' => 'Wrong password', 'register' => 'Registration', 'register-error' => 'Invalid details'];
@endphp
<section id="architecture" data-nav-section class="section overflow-hidden" data-architecture>
    <canvas data-globe class="pointer-events-none absolute top-0 left-1/2 h-112 w-full max-w-4xl -translate-x-1/2 opacity-70" aria-hidden="true"></canvas>

    <div class="wrap relative flex flex-col gap-8">
        <x-section-heading title="Full-Stack Architecture" subtitle="How Everything Connects" />
        <p class="prose-text" data-reveal>
            Follow one request from a form to the database and back. This is a simulation that runs in your browser: nothing is sent to a server, and the people and data are made up.
        </p>

        <div class="needs-js flex flex-wrap gap-2" role="group" aria-label="Choose a request">
            @foreach ($scenarios as $value => $label)
                <button type="button" data-scenario="{{ $value }}" aria-pressed="{{ $loop->first ? 'true' : 'false' }}" class="min-h-11 rounded-lg border border-line bg-page px-4 text-sm font-medium hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-on-accent">{{ $label }}</button>
            @endforeach
        </div>

        <div class="needs-js flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted" data-arch="direction" aria-hidden="true">
            <span class="arch-direction" data-direction="request"><x-icon name="arrow-right" class="size-4!" />Request</span>
            <span class="arch-direction" data-direction="response"><x-icon name="arrow-left" class="size-4!" />Response</span>
        </div>

        <div class="grid xl:grid-cols-[1fr_5rem_1fr_5rem_1fr_5rem_1fr]" data-reveal-children>
            @foreach ($tiers as $tier => [$name, $icon, $stack, $parts])
                <div class="arch-node panel flex flex-col gap-4 p-5 md:max-xl:grid md:max-xl:grid-cols-2 md:max-xl:items-center" data-tier="{{ $tier }}">
                    <div class="flex items-center gap-4">
                        <span class="arch-icon"><x-icon :name="$icon" class="size-8!" /></span>
                        <div>
                            <h3 class="text-lg font-bold">{{ $name }}</h3>
                            <p class="text-sm text-muted">{{ $stack }}</p>
                        </div>
                    </div>
                    <ul class="flex flex-wrap gap-2">
                        @foreach ($parts as $part => $label)
                            <li class="arch-part rounded-md border border-line px-2.5 py-1 text-sm" data-part="{{ $part }}">{{ $label }}</li>
                        @endforeach
                    </ul>
                    @if ($tier === 'frontend')
                        <div class="needs-js mt-auto rounded-lg border border-line bg-page p-3 text-sm" data-arch="form" data-ui="idle" aria-hidden="true">
                            <p class="mb-2 font-medium" data-arch="form-title">Log in</p>
                            <div class="flex items-center gap-2">
                                <span class="h-6 grow rounded bg-raised"></span>
                                <span class="h-6 grow rounded bg-raised"></span>
                                <span class="rounded bg-accent px-2.5 py-1 text-xs font-medium text-on-accent" data-arch="form-button">Log in</span>
                            </div>
                            <p class="arch-ui-status mt-2 min-h-5" data-arch="form-status"></p>
                        </div>
                    @elseif ($tier === 'database')
                        <div class="needs-js mt-auto rounded-lg border border-line bg-page p-3 font-mono text-xs" aria-hidden="true">
                            <p class="mb-2 text-accent">users (id · email · password)</p>
                            <p class="arch-row min-h-8 rounded break-all text-muted" data-arch="row">waiting for a query</p>
                        </div>
                    @endif
                </div>
                @unless ($loop->last)
                    <div class="arch-link relative mx-auto h-20 w-0.5 xl:my-auto xl:h-0.5 xl:w-full" data-wire aria-hidden="true">
                        <span class="arch-wire absolute inset-0"></span>
                        <span class="absolute bottom-3 left-4 text-xs whitespace-nowrap text-muted xl:bottom-5 xl:left-1/2 xl:-translate-x-1/2">{{ ['HTTP', 'PHP', 'SQL'][$loop->index] }}</span>
                        <span class="arch-packet absolute top-0 left-0 z-10 rounded-md px-2 py-1 font-mono text-xs font-bold whitespace-nowrap text-on-accent"></span>
                    </div>
                @endunless
            @endforeach
        </div>

        <div class="needs-js panel grid overflow-hidden lg:grid-cols-2">
            <div class="flex flex-col gap-5 p-5 sm:p-6">
                <div data-arch="detail" aria-live="polite" class="flex flex-col gap-2 lg:min-h-36">
                    <p class="text-sm text-muted" data-arch="counter"></p>
                    <h3 class="text-xl font-bold" data-arch="title"></h3>
                    <p class="text-muted" data-arch="text"></p>
                </div>
                <div class="mt-auto flex flex-wrap gap-3">
                    <button type="button" class="button button-solid group min-w-28" data-arch="play" data-playing="false">
                        <x-icon name="play" class="group-data-[playing=true]:hidden!" /><x-icon name="pause" class="hidden! group-data-[playing=true]:inline-block!" />
                        <span data-arch="play-label">Play</span>
                    </button>
                    <button type="button" class="button button-outline" data-arch="back"><x-icon name="skip-back" />Back</button>
                    <button type="button" class="button button-outline" data-arch="next">Next<x-icon name="skip-forward" /></button>
                    <button type="button" class="button button-outline" data-arch="restart"><x-icon name="rotate-ccw" />Restart</button>
                </div>
            </div>
            <pre class="min-h-56 overflow-x-auto border-t border-line bg-page p-5 font-mono text-sm leading-relaxed sm:p-6 lg:border-t-0 lg:border-l" tabindex="0" aria-label="Code for this step"><code data-arch="code"></code></pre>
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
