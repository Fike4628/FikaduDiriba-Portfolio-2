@props(['name'])
<p id="{{ $name }}-error" class="field-error text-sm text-danger empty:hidden">{{ $errors->first($name) }}</p>
