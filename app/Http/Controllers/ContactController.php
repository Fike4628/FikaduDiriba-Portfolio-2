<?php

namespace App\Http\Controllers;

use App\Http\Requests\ContactRequest;
use App\Mail\ContactMessageReceived;
use App\Models\ContactMessage;
use App\Models\Profile;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Mail;

use function Illuminate\Support\defer;

class ContactController extends Controller
{
    public function store(ContactRequest $request): JsonResponse|RedirectResponse
    {
        if (! $request->isSpam()) {
            $message = ContactMessage::query()->create($request->validated());
            $recipient = Profile::current()->email;

            if (filled($recipient)) {
                defer(fn () => Mail::to($recipient)->send(new ContactMessageReceived($message)));
            }
        }

        $status = 'Thanks for reaching out! Your message has been received.';

        if ($request->expectsJson()) {
            return response()->json(['message' => $status], 201);
        }

        return redirect()->to(route('home').'#contact')->with('contact_status', $status);
    }
}
