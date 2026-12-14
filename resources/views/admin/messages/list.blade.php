@if ($messages->isEmpty())
    <p class="text-muted">No messages yet. Anything sent through the contact form will appear here.</p>
@else
    <ul class="panel divide-y divide-line">
        @foreach ($messages as $message)
            <li><a href="{{ route('admin.messages.show', $message) }}" class="flex flex-wrap items-baseline gap-x-4 px-5 py-4 hover:bg-raised">
                <span @class(['font-bold' => ! $message->read_at])>{{ $message->name }}@unless ($message->read_at) <span class="chip">New</span>@endunless</span>
                <span class="min-w-0 grow truncate text-muted">{{ Str::limit($message->message, 90) }}</span>
                <time datetime="{{ $message->created_at->toIso8601String() }}" class="text-sm text-muted">{{ $message->created_at->diffForHumans() }}</time>
            </a></li>
        @endforeach
    </ul>
@endif
