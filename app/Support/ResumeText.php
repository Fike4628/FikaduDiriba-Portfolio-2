<?php

namespace App\Support;

use Illuminate\Support\Str;

/**
 * Turns the résumé's Markdown into HTML. Text after a bar, as in "Job title | 2026", moves to the right.
 */
class ResumeText
{
    public static function main(?string $markdown): string
    {
        return preg_replace('~<h3>(.+?) \| (.+?)</h3>~', '<h3>$1 <span class="cv-aside">$2</span></h3>', self::html($markdown));
    }

    /**
     * List items get the icon that fits their link, or a map pin when they have none.
     */
    public static function sidebar(?string $markdown): string
    {
        return preg_replace_callback('~<li>(.+?)</li>~s', function (array $matches): string {
            $item = $matches[1];

            if (str_contains($item, ' | ')) {
                return '<li class="cv-pair">'.str_replace(' | ', ' <span class="cv-aside">', $item).'</span></li>';
            }

            $icon = match (true) {
                str_contains($item, 'href="tel:') => 'phone',
                str_contains($item, 'href="mailto:') => 'mail',
                str_contains($item, 'href="https://github.com') => 'git-hub',
                str_contains($item, 'href=') => 'globe',
                default => 'map-pin',
            };

            // Long addresses may wrap before their domain.
            $item = preg_replace_callback('~>[^<]+</a>~', fn (array $link): string => preg_replace('~\.(?=\w+\.)~', '.<wbr>', $link[0]), $item);

            return '<li class="cv-contact">'.Icon::svg('ui', $icon).'<span>'.$item.'</span></li>';
        }, self::html($markdown));
    }

    private static function html(?string $markdown): string
    {
        return Str::markdown((string) $markdown, [
            'html_input' => 'escape',
            'allow_unsafe_links' => false,
            'renderer' => ['soft_break' => "<br>\n"],
        ]);
    }
}
