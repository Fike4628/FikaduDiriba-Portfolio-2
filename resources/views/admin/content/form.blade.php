<x-layouts.admin :title="($record->exists ? 'Edit ' : 'Add ').$type->singular()">
    <form action="{{ $record->exists ? route('admin.content.update', [$type, $record->id]) : route('admin.content.store', $type) }}" method="POST" enctype="multipart/form-data" class="panel flex max-w-2xl flex-col gap-5 p-6">
        @csrf
        @if ($record->exists) @method('PUT') @endif
        @foreach ($type->fields() as $field)
            <x-admin-field
                :name="$field['name']"
                :label="$field['label']"
                :type="$field['type']"
                :value="isset($record->getAttributes()[$field['name']]) ? $record->{$field['name']} : null"
                :help="$field['help'] ?? null"
                :options="$field['options'] ?? []"
                :required="in_array('required', $field['rules'], true)"
            />
        @endforeach
        <div class="flex flex-wrap gap-3">
            <button type="submit" class="button button-solid">Save</button>
            <a href="{{ route('admin.content.index', $type) }}" class="button button-outline">Cancel</a>
        </div>
    </form>
</x-layouts.admin>
