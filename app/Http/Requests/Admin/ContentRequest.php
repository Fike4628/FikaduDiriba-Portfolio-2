<?php

namespace App\Http\Requests\Admin;

use App\Enums\ContentType;
use App\Http\Requests\Concerns\SplitsLines;
use Illuminate\Foundation\Http\FormRequest;

class ContentRequest extends FormRequest
{
    use SplitsLines;

    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        $rules = collect($this->contentType()->fields())->pluck('rules', 'name');

        if ($rules->has('technologies')) {
            $rules->put('technologies.*', ['string', 'max:50']);
        }

        return $rules->all();
    }

    public function contentType(): ContentType
    {
        return $this->route('type');
    }

    protected function prepareForValidation(): void
    {
        foreach ($this->contentType()->fields() as $field) {
            match ($field['type']) {
                'list' => $this->splitLines($field['name']),
                'checkbox' => $this->merge([$field['name'] => $this->boolean($field['name'])]),
                default => null,
            };
        }
    }
}
