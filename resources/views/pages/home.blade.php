<x-layouts.site>
    <x-slot:intro>
        @include('partials.intro')
    </x-slot:intro>

    @include('partials.home.hero')
    @include('partials.home.about')
    @include('partials.home.skills')
    @include('partials.home.projects')
    @include('partials.home.architecture')
    @include('partials.home.experience')
    @include('partials.home.services')
    @include('partials.home.resume')
    @include('partials.home.contact')

    <x-slot:signature>
        @include('partials.home.signature')
    </x-slot:signature>
</x-layouts.site>
