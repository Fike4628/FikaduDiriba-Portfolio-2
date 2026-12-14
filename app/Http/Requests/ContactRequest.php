<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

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
     * The "website" field is hidden from people, so only bots fill it in.
     */
    public function isSpam(): bool
    {
        return $this->filled('website');
    }

    protected function getRedirectUrl(): string
    {
        return route('home').'#contact';
    }
}
