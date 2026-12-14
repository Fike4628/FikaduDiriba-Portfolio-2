<?php

namespace App\Http\Requests\Concerns;

trait SplitsLines
{
    /**
     * Turn a one-item-per-line textarea into an array before validation.
     */
    protected function splitLines(string $field): void
    {
        $lines = preg_split('/\R/u', $this->string($field)->toString()) ?: [];

        $this->merge([
            $field => array_values(array_filter(array_map(trim(...), $lines), filled(...))),
        ]);
    }
}
