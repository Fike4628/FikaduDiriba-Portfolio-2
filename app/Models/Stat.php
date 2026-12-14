<?php

namespace App\Models;

use App\Models\Concerns\Sortable;
use Database\Factories\StatFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['value', 'label', 'sort_order'])]
class Stat extends Model
{
    /** @use HasFactory<StatFactory> */
    use HasFactory, Sortable;
}
