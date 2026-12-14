<?php

namespace App\Enums;

use App\Models\Experience;
use App\Models\Project;
use App\Models\Service;
use App\Models\Skill;
use App\Models\SocialLink;
use App\Models\Stat;
use App\Support\Icon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

/**
 * The list-style content that can be managed in the admin. Each case describes
 * its model and form fields, so one controller and one form serve them all.
 *
 * @phpstan-type Field array{name: string, label: string, type: string, rules: list<mixed>, help?: string, options?: array<string, string>}
 */
enum ContentType: string
{
    case Projects = 'projects';
    case Skills = 'skills';
    case Experience = 'experience';
    case Services = 'services';
    case Stats = 'stats';
    case SocialLinks = 'social-links';

    /**
     * @return class-string<Model>
     */
    public function model(): string
    {
        return match ($this) {
            self::Projects => Project::class,
            self::Skills => Skill::class,
            self::Experience => Experience::class,
            self::Services => Service::class,
            self::Stats => Stat::class,
            self::SocialLinks => SocialLink::class,
        };
    }

    public function label(): string
    {
        return Str::headline($this->value);
    }

    public function singular(): string
    {
        return match ($this) {
            self::Experience => 'experience entry',
            default => Str::singular(Str::lower($this->label())),
        };
    }

    public function icon(): string
    {
        return match ($this) {
            self::Projects => 'folder-git-2',
            self::Skills => 'layers',
            self::Experience => 'briefcase',
            self::Services => 'sparkles',
            self::Stats => 'chart-column',
            self::SocialLinks => 'link',
        };
    }

    /**
     * The attribute that names a record in the admin list.
     */
    public function titleAttribute(): string
    {
        return match ($this) {
            self::Skills => 'name',
            self::Stats => 'label',
            self::SocialLinks => 'platform',
            default => 'title',
        };
    }

    /**
     * The attribute shown beneath the title in the admin list.
     */
    public function detailAttribute(): string
    {
        return match ($this) {
            self::Projects => 'summary',
            self::Skills => 'icon',
            self::Experience => 'period',
            self::Services => 'description',
            self::Stats => 'value',
            self::SocialLinks => 'url',
        };
    }

    /**
     * @return list<Field>
     */
    public function fields(): array
    {
        $fields = match ($this) {
            self::Projects => [
                $this->text('title', 'Title'),
                $this->text('summary', 'Short summary'),
                $this->textarea('description', 'Full description', 'Shown on the project page.'),
                ['name' => 'technologies', 'label' => 'Technologies', 'type' => 'list', 'rules' => ['required', 'array', 'min:1'], 'help' => 'One per line.'],
                ['name' => 'image', 'label' => 'Cover image', 'type' => 'image', 'rules' => ['nullable', 'image', 'max:4096'], 'help' => 'JPG, PNG or WebP up to 4 MB. A wide screenshot works best.'],
                $this->url('demo_url', 'Live demo URL'),
                $this->url('repository_url', 'GitHub URL'),
                ['name' => 'is_featured', 'label' => 'Show on the home page', 'type' => 'checkbox', 'rules' => ['boolean']],
                ['name' => 'is_upcoming', 'label' => 'Show a "Coming soon" label', 'type' => 'checkbox', 'rules' => ['boolean']],
            ],
            self::Skills => [
                $this->text('name', 'Name'),
                $this->select('category', 'Category', collect(SkillCategory::cases())->mapWithKeys(fn (SkillCategory $category): array => [$category->value => $category->label()])->all()),
                $this->iconSelect('tech'),
            ],
            self::Experience => [
                $this->select('kind', 'Kind', collect(ExperienceKind::cases())->mapWithKeys(fn (ExperienceKind $kind): array => [$kind->value => $kind->label()])->all()),
                ['name' => 'period', 'label' => 'Period', 'type' => 'text', 'rules' => ['required', 'string', 'max:50'], 'help' => 'For example: 2023 – Present'],
                $this->text('title', 'Title'),
                $this->text('organization', 'Organization', required: false),
                $this->textarea('description', 'Description'),
            ],
            self::Services => [
                $this->text('title', 'Title'),
                $this->textarea('description', 'Description'),
                $this->iconSelect('ui'),
            ],
            self::Stats => [
                ['name' => 'value', 'label' => 'Value', 'type' => 'text', 'rules' => ['required', 'string', 'max:20'], 'help' => 'For example: 15+ or 100%'],
                $this->text('label', 'Label'),
            ],
            self::SocialLinks => [
                $this->text('platform', 'Platform'),
                $this->iconSelect('social'),
                $this->url('url', 'Profile URL', 'The icon stays hidden on the live site until this is filled in.'),
            ],
        };

        return [
            ...$fields,
            ['name' => 'sort_order', 'label' => 'Position', 'type' => 'number', 'rules' => ['required', 'integer', 'min:0', 'max:65535'], 'help' => 'Lower numbers come first.'],
        ];
    }

    /**
     * @return Field
     */
    private function text(string $name, string $label, bool $required = true): array
    {
        return ['name' => $name, 'label' => $label, 'type' => 'text', 'rules' => [$required ? 'required' : 'nullable', 'string', 'max:255']];
    }

    /**
     * @return Field
     */
    private function textarea(string $name, string $label, string $help = ''): array
    {
        return ['name' => $name, 'label' => $label, 'type' => 'textarea', 'rules' => ['nullable', 'string', 'max:5000'], 'help' => $help];
    }

    /**
     * @return Field
     */
    private function url(string $name, string $label, string $help = ''): array
    {
        return ['name' => $name, 'label' => $label, 'type' => 'url', 'rules' => ['nullable', 'url:http,https', 'max:255'], 'help' => $help];
    }

    /**
     * @param  array<string, string>  $options
     * @return Field
     */
    private function select(string $name, string $label, array $options): array
    {
        return ['name' => $name, 'label' => $label, 'type' => 'select', 'rules' => ['required', Rule::in(array_keys($options))], 'options' => $options];
    }

    /**
     * @return Field
     */
    private function iconSelect(string $set): array
    {
        return $this->select('icon', 'Icon', Icon::names($set)->mapWithKeys(fn (string $name): array => [$name => $name])->all());
    }
}
