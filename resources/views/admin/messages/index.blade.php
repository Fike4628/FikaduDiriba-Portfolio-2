<x-layouts.admin title="Messages">
    @include('admin.messages.list')
    {{ $messages->links() }}
</x-layouts.admin>
