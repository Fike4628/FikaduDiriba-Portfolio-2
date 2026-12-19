<?php

use Database\Seeders\PortfolioSeeder;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Only runs on the live site, and only if it already has content.
        if (! app()->isProduction() || DB::table('profiles')->doesntExist()) {
            return;
        }

        DB::transaction(function (): void {
            foreach (['profiles', 'stats', 'skills', 'projects', 'experiences', 'services', 'social_links'] as $table) {
                DB::table($table)->delete();
            }

            (new PortfolioSeeder)->run();
        });
    }

    public function down(): void
    {
        // The old content cannot be brought back.
    }
};