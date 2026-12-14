<?php

namespace App\Models;

use App\Models\Concerns\Sortable;
use App\Support\Media;
use Database\Factories\ProjectFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

#[Fillable(['title', 'summary', 'description', 'technologies', 'image', 'demo_url', 'repository_url', 'is_featured', 'is_upcoming', 'sort_order'])]
class Project extends Model
{
    /** @use HasFactory<ProjectFactory> */
    use HasFactory, Sortable;

    protected static function booted(): void
    {
        static::creating(function (Project $project): void {
            $project->slug ??= self::uniqueSlug($project->title);
        });
    }

    public function imageUrl(): ?string
    {
        return Media::url($this->image);
    }

    /**
     * @param  Builder<static>  $query
     */
    #[Scope]
    protected function featured(Builder $query): void
    {
        $query->where('is_featured', true);
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'technologies' => 'array',
            'is_featured' => 'boolean',
            'is_upcoming' => 'boolean',
        ];
    }

    private static function uniqueSlug(string $title): string
    {
        $base = Str::slug($title) ?: 'project';
        $slug = $base;

        for ($suffix = 2; self::query()->where('slug', $slug)->exists(); $suffix++) {
            $slug = "{$base}-{$suffix}";
        }

        return $slug;
    }
}
