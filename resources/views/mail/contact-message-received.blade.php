{{-- Plain text email: nothing here is interpreted as HTML, so values are not entity-encoded. --}}
From: {!! $contactMessage->name !!} <{!! $contactMessage->email !!}>

{!! $contactMessage->message !!}

--
Reply to this email to answer directly, or open it in the admin:
{!! route('admin.messages.show', $contactMessage) !!}
