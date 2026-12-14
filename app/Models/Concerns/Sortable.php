<?php

namespace App\Models\Concerns;

use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;

trait Sortable
{
    /**
     * @param  Builder<static>  $query
     */
    #[Scope]
    protected function sorted(Builder $query): void
    {
        $query->orderBy('sort_order')->orderBy('id');
    }
}
