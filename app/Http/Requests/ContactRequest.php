<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Encryption\DecryptException;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Crypt;

class ContactRequest extends FormRequest
{
    /**
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'string', 'email', 'max:255'],
            'message' => ['required', 'string', 'min:10', 'max:5000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Please enter your name.',
            'email.required' => 'Please enter your email address.',
            'email.email' => 'That email address does not look right.',
            'message.required' => 'Please write a message.',
            'message.min' => 'Please write at least :min characters.',
        ];
    }

    /**
     * Seconds a person needs at least to fill in the form. Bots post at once.
     */
    private const MINIMUM_SECONDS = 3;

    /**
     * The "website" field is hidden from people, so only bots fill it in. The form also carries the time it was shown,
     * encrypted so it cannot be faked; a message without it, or sent faster than a person can type, is from a bot.
     */
    public function isSpam(): bool
    {
        return $this->filled('website') || $this->wasSentTooFast();
    }

    private function wasSentTooFast(): bool
    {
        try {
            $shownAt = (int) Crypt::decryptString($this->string('started')->toString());
        } catch (DecryptException) {
            return true;
        }

        return now()->timestamp - $shownAt < self::MINIMUM_SECONDS;
    }

    protected function getRedirectUrl(): string
    {
        return route('home').'#contact';
    }
}
