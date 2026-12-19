<?php

namespace App\Http\Controllers;

use App\Http\Requests\ContactRequest;
use App\Mail\ContactMessageReceived;
use App\Models\ContactMessage;
use App\Models\Profile;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;

class ContactController extends Controller
{
    /**
     * Stores the message and emails it to the owner. Both happen together: if the mail server does not accept the
     * email, nothing is stored and the visitor is told, so "Message sent" only ever means it really was sent.
     */
    public function store(ContactRequest $request): JsonResponse|RedirectResponse
    {
        if (! $request->isSpam()) {
            $recipient = Profile::current()->email;

            try {
                DB::transaction(function () use ($request, $recipient): void {
                    $message = ContactMessage::query()->create($request->validated());

                    if (filled($recipient)) {
                        Mail::to($recipient)->send(new ContactMessageReceived($message));
                    }
                });
            } catch (TransportExceptionInterface $exception) {
                report($exception);

                return $this->failed($request, $recipient);
            }
        }

        $status = 'Thanks for reaching out! Your message has been received.';

        if ($request->expectsJson()) {
            return response()->json(['message' => $status], 201);
        }

        return redirect()->to(route('home').'#contact')->with('contact_status', $status);
    }

    /**
     * Keeps everything the visitor wrote, so they can try again.
     */
    private function failed(ContactRequest $request, ?string $recipient): JsonResponse|RedirectResponse
    {
        $error = 'Your message could not be sent right now. Please try again in a few minutes'
            .(filled($recipient) ? ', or email me at '.$recipient.'.' : '.');

        if ($request->expectsJson()) {
            return response()->json(['message' => $error], 503);
        }

        return redirect()->to(route('home').'#contact')->withInput()->withErrors(['message' => $error]);
    }
}
