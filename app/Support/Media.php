<?php

namespace App\Support;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

/**
 * Resolves stored media. Paths beginning with "images/" ship with the
 * application in /public; everything else is an upload on the public disk.
 */
class Media
{
    private const BUNDLED_PREFIX = 'images/';

    public static function url(?string $path): ?string
    {
        if (blank($path)) {
            return null;
        }

        return asset(self::isBundled($path) ? $path : 'storage/'.$path);
    }

    public static function store(UploadedFile $file, string $directory): string
    {
        return $file->store('uploads/'.$directory, 'public');
    }

    public static function delete(?string $path): void
    {
        if (filled($path) && ! self::isBundled($path)) {
            Storage::disk('public')->delete($path);
        }
    }

    private static function isBundled(string $path): bool
    {
        return str_starts_with($path, self::BUNDLED_PREFIX);
    }
}
