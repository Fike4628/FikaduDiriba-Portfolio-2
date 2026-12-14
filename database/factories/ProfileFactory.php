<?php

namespace Database\Factories;

use App\Models\Profile;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Profile>
 */
class ProfileFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'title' => fake()->jobTitle(),
            'tagline' => fake()->sentence(),
            'intro' => fake()->sentence(),
            'about' => fake()->paragraph(),
            'highlights' => [fake()->sentence(3)],
            'email' => fake()->safeEmail(),
            'phones' => ['+251 900 000000'],
        ];
    }
}
