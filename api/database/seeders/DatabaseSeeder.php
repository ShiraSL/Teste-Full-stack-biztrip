<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Dados mínimos do desafio. Pode ser executado várias vezes sem duplicar.
     */
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'teste@biztrip.com.br'],
            ['name' => 'Usuário Teste', 'password' => 'password'],
        );

        $this->call(ProviderSeeder::class);
    }
}
