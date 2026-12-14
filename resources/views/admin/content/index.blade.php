<x-layouts.admin :title="$type->label()">
    <x-slot:actions><a href="{{ route('admin.content.create', $type) }}" class="button button-solid"><x-icon name="plus" />Add {{ $type->singular() }}</a></x-slot:actions>
    @if ($records->isEmpty())
        <p class="text-muted">Nothing here yet.</p>
    @else
        <ul class="panel divide-y divide-line">
            @foreach ($records as $record)
                <li class="flex items-center gap-3 px-5 py-3">
                    <div class="min-w-0 grow">
                        <p class="font-bold">{{ $record->{$type->titleAttribute()} }}</p>
                        <p class="truncate text-sm text-muted">{{ $record->{$type->detailAttribute()} ?? 'Not set' }}</p>
                    </div>
                    <a href="{{ route('admin.content.edit', [$type, $record->id]) }}" class="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-raised hover:text-accent" aria-label="Edit {{ $record->{$type->titleAttribute()} }}"><x-icon name="pencil" /></a>
                    <form action="{{ route('admin.content.destroy', [$type, $record->id]) }}" method="POST" data-confirm="Delete “{{ $record->{$type->titleAttribute()} }}”? This cannot be undone.">
                        @csrf @method('DELETE')
                        <button type="submit" class="grid size-11 place-items-center rounded-lg hover:bg-raised hover:text-danger" aria-label="Delete {{ $record->{$type->titleAttribute()} }}"><x-icon name="trash-2" /></button>
                    </form>
                </li>
            @endforeach
        </ul>
    @endif
</x-layouts.admin>
