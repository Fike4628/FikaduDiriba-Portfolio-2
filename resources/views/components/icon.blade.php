@props(['name', 'set' => 'ui'])
<span {{ $attributes->class(['icon', 'icon-mono' => $set === 'social' || in_array($name, ['github', 'express'])]) }} aria-hidden="true">{!! App\Support\Icon::svg($set, $name) !!}</span>
