<?php

namespace App\Support;

use Illuminate\Support\Collection;
use Illuminate\Support\Facades\File;

/**
 * Inline SVG icons stored in resources/svg/{set}/{name}.svg.
 */
class Icon
{
    /** @var array<string, string> */
    private static array $cache = [];

    public static function svg(string $set, string $name): string
    {
        return self::$cache["{$set}/{$name}"] ??= self::load($set, $name);
    }

    /**
     * @return Collection<int, string>
     */
    public static function names(string $set): Collection
    {
        return collect(File::files(resource_path("svg/{$set}")))
            ->map(fn ($file): string => $file->getFilenameWithoutExtension())
            ->sort()
            ->values();
    }

    private static function load(string $set, string $name): string
    {
        $path = resource_path('svg/'.basename($set).'/'.basename($name).'.svg');

        if (! File::exists($path)) {
            return '';
        }

        $svg = preg_replace('/<!--.*?-->|<title>.*?<\/title>/s', '', File::get($path));

        // Inlined icons share one document, so ids such as "a" must not collide between them.
        $svg = preg_replace('/(\bid="|url\(#|href="#)/', '$1'.basename($name).'-', $svg);

        return trim(preg_replace('/<svg\b/', '<svg aria-hidden="true" focusable="false"', $svg, 1));
    }
}
