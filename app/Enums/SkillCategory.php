<?php

namespace App\Enums;

enum SkillCategory: string
{
    case Frontend = 'frontend';
    case Backend = 'backend';
    case Database = 'database';
    case Tools = 'tools';

    public function label(): string
    {
        return match ($this) {
            self::Frontend => 'Frontend',
            self::Backend => 'Backend',
            self::Database => 'Databases',
            self::Tools => 'Dev tools',
        };
    }
}
