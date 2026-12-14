<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('profiles', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('title');
            $table->string('affiliation')->nullable();
            $table->string('tagline');
            $table->text('intro');
            $table->text('about');
            $table->text('story')->nullable();
            $table->text('objective')->nullable();
            $table->json('highlights');
            $table->string('more_skills')->nullable();
            $table->string('email');
            $table->json('phones');
            $table->string('location')->nullable();
            $table->string('hero_image')->nullable();
            $table->string('about_image')->nullable();
            $table->string('cv_path')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('profiles');
    }
};
