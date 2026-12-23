<?php

namespace Database\Seeders;

use App\Models\Provider;
use Illuminate\Database\Seeder;

class ProviderSeeder extends Seeder
{
    public function run(): void
    {
        foreach ($this->providers() as $data) {
            $provider = Provider::updateOrCreate(
                ['slug' => $data['slug']],
                ['name' => $data['name'], 'logo' => $data['logo'], 'service_type' => $data['service_types'][0]],
            );

            foreach ($data['service_types'] as $serviceType) {
                $provider->serviceTypes()->firstOrCreate(['service_type' => $serviceType]);
            }

            foreach ($data['parameters'] as $index => [$title, $description, $inputType, $required]) {
                $provider->parameters()->updateOrCreate(
                    ['title' => $title],
                    [
                        'description' => $description,
                        'input_type' => $inputType,
                        'required' => $required,
                        'sort_order' => $index + 1,
                    ],
                );
            }
        }
    }

    /**
     * @return list<array{name: string, slug: string, logo: string, service_types: non-empty-list<string>, parameters: list<array{string, string, string, bool}>}>
     */
    private function providers(): array
    {
        return [
            [
                'name' => 'Voa Brasil',
                'slug' => 'voa-brasil',
                'logo' => 'https://placehold.co/96x96?text=VB',
                'service_types' => ['airway'],
                'parameters' => [
                    ['Usuário', 'Usuário de acesso à companhia aérea', 'text', true],
                    ['Senha', 'Senha de integração', 'password', true],
                    ['Código da agência', 'Código numérico da agência', 'number', true],
                ],
            ],
            [
                'name' => 'Hotel Prime',
                'slug' => 'hotel-prime',
                'logo' => 'https://placehold.co/96x96?text=HP',
                'service_types' => ['hotel'],
                'parameters' => [
                    ['API Key', 'Chave de acesso fornecida pelo hotel', 'text', true],
                    ['Secret', 'Segredo da integração', 'password', true],
                    ['URL de callback', 'Endereço que recebe as notificações', 'url', false],
                ],
            ],
            [
                'name' => 'Rodoviária Já',
                'slug' => 'rodoviaria-ja',
                'logo' => 'https://placehold.co/96x96?text=RJ',
                'service_types' => ['road'],
                'parameters' => [
                    ['Token', 'Token de autenticação da rodoviária', 'password', true],
                    ['E-mail de contato', 'E-mail para contato técnico', 'email', false],
                ],
            ],
        ];
    }
}
