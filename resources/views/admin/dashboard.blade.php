<x-layouts.admin title="Dashboard">
    @if ($socialLinksWithoutUrl > 0)
        <p class="panel p-4">{{ $socialLinksWithoutUrl }} social {{ Str::plural('link', $socialLinksWithoutUrl) }} {{ $socialLinksWithoutUrl === 1 ? 'has' : 'have' }} no URL and will not appear on the live site. <a href="{{ route('admin.content.index', App\Enums\ContentType::SocialLinks) }}" class="text-accent underline">Add {{ $socialLinksWithoutUrl === 1 ? 'it' : 'them' }}</a></p>
    @endif
    <ul class="grid grid-cols-2 gap-4 sm:grid-cols-3">
        @foreach (App\Enums\ContentType::cases() as $type)
            <li><a href="{{ route('admin.content.index', $type) }}" class="panel flex items-center gap-4 p-5 hover:border-accent">
                <x-icon :name="$type->icon()" class="size-7! text-accent" />
                <span><span class="block text-2xl font-bold tabular-nums">{{ $counts[$type->value] }}</span><span class="text-muted">{{ $type->label() }}</span></span>
            </a></li>
        @endforeach
    </ul>
    <section class="flex flex-col gap-4">
        <h2 class="text-xl font-bold">Latest messages</h2>
        @include('admin.messages.list', ['messages' => $recentMessages])
    </section>
</x-layouts.admin>
