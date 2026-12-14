<?php

namespace App\Enums;

enum ExperienceKind: string
{
    case Education = 'education';
    case Work = 'work';

    public function label(): string
    {
        return match ($this) {
            self::Education => 'Education',
            self::Work => 'Work',
        };
    }
}
