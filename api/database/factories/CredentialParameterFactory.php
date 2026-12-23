<?php

namespace Database\Factories;

use App\Enums\InputType;
use App\Models\CredentialParameter;
use App\Models\Provider;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<CredentialParameter>
 */
class CredentialParameterFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'provider_id' => Provider::factory(),
            'title' => fake()->unique()->words(2, true),
            'description' => fake()->sentence(),
            'input_type' => InputType::Text,
            'required' => false,
            'sort_order' => 0,
        ];
    }

    public function required(): static
    {
        return $this->state(['required' => true]);
    }

    public function ofType(InputType $inputType): static
    {
        return $this->state(['input_type' => $inputType]);
    }
}
