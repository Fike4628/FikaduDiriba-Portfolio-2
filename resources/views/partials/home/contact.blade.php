<section id="contact" data-nav-section class="section">
    <div class="wrap grid gap-12 lg:grid-cols-2">
        <div class="flex flex-col gap-8">
            <x-section-heading title="Get In Touch" subtitle="Let's work together! Feel free to reach out." />
            <ul class="flex flex-col gap-2 text-lg" data-reveal-children>
                @if ($profile->phones)
                    <li class="flex items-center gap-4">
                        <x-icon name="phone" class="text-accent" />
                        <span class="flex flex-wrap gap-x-3">
                            @foreach ($profile->phones as $phone)
                                <a href="tel:{{ preg_replace('/[^+\d]/', '', $phone) }}" class="flex min-h-11 items-center hover:text-accent">{{ $phone }}</a>
                            @endforeach
                        </span>
                    </li>
                @endif
                @if ($profile->email)
                    <li class="flex items-center gap-4">
                        <x-icon name="mail" class="text-accent" />
                        <a href="mailto:{{ $profile->email }}" class="flex min-h-11 items-center break-all hover:text-accent">{{ $profile->email }}</a>
                    </li>
                @endif
                @if ($profile->location)
                    <li class="flex min-h-11 items-center gap-4"><x-icon name="map-pin" class="text-accent" />{{ $profile->location }}</li>
                @endif
            </ul>
            <x-social-links />
        </div>

        <div class="panel relative overflow-hidden p-5 sm:p-7" data-contact data-reveal>
            <form action="{{ route('contact.store') }}" method="POST" class="flex flex-col gap-5" data-contact-form @if (session('contact_status')) hidden @endif>
                @csrf
                <input type="hidden" name="started" value="{{ Crypt::encryptString((string) now()->timestamp) }}">
                <x-floating-field name="name" label="Your Name" required maxlength="100" autocomplete="name" />
                <x-floating-field name="email" label="Your Email" type="email" required maxlength="255" autocomplete="email" />
                <x-floating-field name="message" label="Your Message" type="textarea" rows="5" required minlength="10" maxlength="5000" />
                <div class="absolute -left-[999rem]" aria-hidden="true">
                    <label for="website">Leave this empty</label>
                    <input id="website" name="website" type="text" tabindex="-1" autocomplete="off">
                </div>
                <button type="submit" class="button button-solid w-full"><span data-label>Send Message</span> <x-icon name="send" class="send-icon" /></button>
                <p role="status" data-form-status class="empty:hidden"></p>
            </form>

            <div class="contact-success" data-contact-success tabindex="-1" @unless (session('contact_status')) hidden @endunless>
                <svg class="success-check" viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <circle cx="40" cy="40" r="35" pathLength="1" />
                    <path d="M25 41l11 11 20-23" pathLength="1" />
                </svg>
                <h3 class="text-2xl font-bold">Message sent</h3>
                <p class="max-w-xs text-muted" data-success-text>{{ session('contact_status') }}</p>
                <button type="button" class="button button-outline needs-js" data-contact-again>Send another message</button>
            </div>
        </div>
    </div>
</section>
