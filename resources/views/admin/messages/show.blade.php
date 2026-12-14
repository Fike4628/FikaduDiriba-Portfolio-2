<x-layouts.admin title="Message from {{ $message->name }}">
    <article class="panel flex max-w-3xl flex-col gap-5 p-6">
        <p class="text-muted"><a href="mailto:{{ $message->email }}" class="text-accent hover:underline">{{ $message->email }}</a>, {{ $message->created_at->format('j M Y, H:i') }}</p>
        <p class="break-words whitespace-pre-line">{{ $message->message }}</p>
        <div class="flex flex-wrap gap-3">
            <a href="mailto:{{ $message->email }}" class="button button-solid"><x-icon name="mail" />Reply by email</a>
            <form action="{{ route('admin.messages.destroy', $message) }}" method="POST" data-confirm="Delete this message? This cannot be undone.">
                @csrf @method('DELETE')
                <button type="submit" class="button button-outline"><x-icon name="trash-2" />Delete</button>
            </form>
        </div>
    </article>
</x-layouts.admin>
