<?php

namespace Database\Factories;

use App\Enums\ExperienceKind;
use App\Models\Experience;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Experience>
 */
class ExperienceFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'kind' => ExperienceKind::Work,
            'period' => '2024 – 2025',
            'title' => fake()->jobTitle(),
            'organization' => fake()->company(),
            'description' => fake()->sentence(),
        ];
    }
}
