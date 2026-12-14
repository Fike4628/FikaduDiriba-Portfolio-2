<?php

namespace App\Models;

use App\Support\Media;
use Database\Factories\ProfileFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'name', 'title', 'affiliation', 'tagline', 'intro', 'about', 'story', 'story_url', 'objective', 'resume', 'resume_sidebar', 'resume_photo', 'highlights',
    'more_skills', 'email', 'phones', 'location', 'hero_image', 'about_image', 'cv_path',
])]
class Profile extends Model
{
    /** @use HasFactory<ProfileFactory> */
    use HasFactory;

    /**
     * Fallbacks that keep the site presentable before the database is seeded.
     *
     * @var array<string, mixed>
     */
    protected $attributes = [
        'name' => 'Fiqadu Diriba',
        'title' => 'Full-Stack Developer',
        'tagline' => 'Turning Ideas Into Real Solutions.',
        'intro' => '',
        'about' => '',
        'highlights' => '[]',
        'email' => '',
        'phones' => '[]',
    ];

    /**
     * The portfolio describes one person, so there is a single profile row.
     */
    public static function current(): self
    {
        return once(fn (): self => self::query()->oldest('id')->firstOrNew());
    }

    public function firstName(): string
    {
        return str($this->name)->before(' ')->toString();
    }

    public function heroImageUrl(): ?string
    {
        return Media::url($this->hero_image);
    }

    public function aboutImageUrl(): ?string
    {
        return Media::url($this->about_image);
    }

    public function resumePhotoUrl(): ?string
    {
        return Media::url($this->resume_photo);
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'highlights' => 'array',
            'phones' => 'array',
        ];
    }
}
