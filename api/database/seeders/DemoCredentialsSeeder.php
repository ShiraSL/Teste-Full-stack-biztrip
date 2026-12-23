<?php

namespace Database\Seeders;

use App\Enums\InputType;
use App\Models\Credential;
use App\Models\CredentialParameter;
use App\Models\Provider;
use App\Services\CredentialService;
use Illuminate\Database\Seeder;

/**
 * Opcional: 15 credenciais fictícias para ver a paginação.
 * Uso: php artisan db:seed --class=DemoCredentialsSeeder
 */
class DemoCredentialsSeeder extends Seeder
{
    private const TOTAL = 15;

    public function run(CredentialService $credentials): void
    {
        $providers = Provider::query()->with('parameters')->orderBy('id')->get();

        for ($number = 1; $number <= self::TOTAL; $number++) {
            $provider = $providers[($number - 1) % $providers->count()];
            $description = sprintf('%s - demo %02d', $provider->name, $number);

            if (Credential::where('description', $description)->exists()) {
                continue;
            }

            $credentials->create(
                $provider,
                ['description' => $description, 'service_type' => $provider->service_type],
                $provider->parameters
                    ->mapWithKeys(fn (CredentialParameter $parameter): array => [$parameter->id => $this->exampleValue($parameter)])
                    ->all(),
            );
        }
    }

    private function exampleValue(CredentialParameter $parameter): string
    {
        return match ($parameter->input_type) {
            InputType::Text, InputType::Password => 'valor-demo',
            InputType::Number => '12345',
            InputType::Email => 'contato@example.com',
            InputType::Url => 'https://example.com/callback',
            InputType::Cnpj => '12.345.678/0001-95',
        };
    }
}
