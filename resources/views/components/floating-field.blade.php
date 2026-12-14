@props(['name', 'label', 'type' => 'text'])
@php
    $control = $attributes->merge([
        'id' => $name,
        'name' => $name,
        'class' => 'field',
        // The label floats up once the field is no longer showing its (blank) placeholder.
        'placeholder' => ' ',
        'aria-describedby' => $name.'-error',
        'aria-invalid' => $errors->has($name) ? 'true' : 'false',
    ]);
@endphp
<div class="floating-field">
    @if ($type === 'textarea')
        <textarea {{ $control }}>{{ old($name) }}</textarea>
    @else
        <input type="{{ $type }}" value="{{ old($name) }}" {{ $control }}>
    @endif
    <label for="{{ $name }}">{{ $label }}</label>
    <x-form-error :$name />
</div>
