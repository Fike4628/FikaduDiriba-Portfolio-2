@php
    // Links without a URL are hidden from visitors, but shown dimmed during local development as a reminder.
    $visibleSocialLinks = app()->isLocal() ? $socialLinks : $socialLinks->whereNotNull('url');
@endphp
@if ($visibleSocialLinks->isNotEmpty())
    <ul {{ $attributes->class('flex flex-wrap gap-3') }} aria-label="Social profiles">
        @foreach ($visibleSocialLinks as $socialLink)
            <li>
                @if ($socialLink->url)
                    <a href="{{ $socialLink->url }}" target="_blank" rel="noopener me" aria-label="{{ $socialLink->platform }}" class="social-link"><x-icon set="social" :name="$socialLink->icon" /></a>
                @else
                    <span title="Add the {{ $socialLink->platform }} URL in the admin to publish this link" class="social-link border-dashed! opacity-60"><x-icon set="social" :name="$socialLink->icon" /></span>
                @endif
            </li>
        @endforeach
    </ul>
@endif
