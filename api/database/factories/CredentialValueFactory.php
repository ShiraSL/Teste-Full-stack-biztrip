<?php

namespace Database\Factories;

use App\Models\Credential;
use App\Models\CredentialParameter;
use App\Models\CredentialValue;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<CredentialValue>
 */
class CredentialValueFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'credential_id' => Credential::factory(),
            'credential_parameter_id' => CredentialParameter::factory(),
            'value' => fake()->word(),
            'is_encrypted' => false,
        ];
    }
}
