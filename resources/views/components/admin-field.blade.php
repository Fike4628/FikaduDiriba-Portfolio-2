@props(['name', 'label', 'type' => 'text', 'value' => null, 'help' => null, 'options' => [], 'required' => false, 'rows' => 5])
@php
    $value = $value instanceof BackedEnum ? $value->value : $value;
    $value = old($name, $type === 'list' ? implode("\n", (array) $value) : $value);
    $hasError = $errors->has($name) || $errors->has($name.'.*');
    $control = $attributes->merge([
        'id' => $name,
        'name' => $name,
        'class' => 'field',
        'aria-describedby' => $name.'-help '.$name.'-error',
        'aria-invalid' => $hasError ? 'true' : 'false',
        'required' => $required,
    ]);
@endphp
@if ($type === 'checkbox')
    <label class="flex min-h-11 items-center gap-3 font-medium"><input type="checkbox" name="{{ $name }}" value="1" @checked($value) class="size-5 accent-accent">{{ $label }}</label>
@else
    <div class="flex flex-col gap-1.5">
        <label for="{{ $name }}" class="font-medium">{{ $label }}@unless ($required || in_array($type, ['image', 'file'])) <span class="font-normal text-muted">(optional)</span>@endunless</label>
        @if ($type === 'textarea' || $type === 'list')
            <textarea {{ $control }} rows="{{ $type === 'list' ? 4 : $rows }}">{{ $value }}</textarea>
        @elseif ($type === 'select')
            <select {{ $control }}>
                @foreach ($options as $optionValue => $optionLabel)
                    <option value="{{ $optionValue }}" @selected((string) $value === (string) $optionValue)>{{ $optionLabel }}</option>
                @endforeach
            </select>
        @elseif ($type === 'image')
            @if (App\Support\Media::url($value))
                <img src="{{ App\Support\Media::url($value) }}" alt="Current image" class="h-28 w-fit rounded-lg border border-line">
            @endif
            <input type="file" accept="image/*" {{ $control }}>
        @elseif ($type === 'file')
            <input type="file" {{ $control }}>
        @else
            <input type="{{ $type }}" value="{{ $value }}" {{ $control }}>
        @endif
        <p id="{{ $name }}-help" class="text-sm text-muted empty:hidden">{{ $help }}</p>
        <p id="{{ $name }}-error" class="text-sm text-danger empty:hidden">{{ $errors->first($name) ?: $errors->first($name.'.*') }}</p>
    </div>
@endif
