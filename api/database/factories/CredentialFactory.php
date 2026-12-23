<?php

namespace Database\Factories;

use App\Models\Credential;
use App\Models\Provider;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Credential>
 */
class CredentialFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'provider_id' => Provider::factory(),
            'description' => fake()->sentence(3),
            'service_type' => 'hotel',
            'active' => true,
        ];
    }
}
