<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\Concerns\SplitsLines;
use Illuminate\Foundation\Http\FormRequest;

class ProfileRequest extends FormRequest
{
    use SplitsLines;

    /**
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'title' => ['required', 'string', 'max:255'],
            'affiliation' => ['nullable', 'string', 'max:255'],
            'tagline' => ['required', 'string', 'max:255'],
            'intro' => ['required', 'string', 'max:1000'],
            'about' => ['required', 'string', 'max:3000'],
            'story' => ['nullable', 'string', 'max:10000'],
            'story_url' => ['nullable', 'url:http,https', 'max:255'],
            'objective' => ['nullable', 'string', 'max:1000'],
            'resume' => ['nullable', 'string', 'max:10000'],
            'resume_sidebar' => ['nullable', 'string', 'max:5000'],
            'resume_photo' => ['nullable', 'image', 'max:4096'],
            'highlights' => ['array', 'max:8'],
            'highlights.*' => ['string', 'max:255'],
            'more_skills' => ['nullable', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'phones' => ['array', 'max:4'],
            'phones.*' => ['string', 'max:30'],
            'location' => ['nullable', 'string', 'max:255'],
            'hero_image' => ['nullable', 'image', 'max:4096'],
            'about_image' => ['nullable', 'image', 'max:4096'],
            'cv_path' => ['nullable', 'file', 'mimes:pdf', 'max:5120'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return ['cv_path' => 'CV'];
    }

    protected function prepareForValidation(): void
    {
        $this->splitLines('highlights');
        $this->splitLines('phones');
    }
}
