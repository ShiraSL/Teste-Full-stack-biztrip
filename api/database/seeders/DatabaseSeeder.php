<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'teste@biztrip.com.br'],
            ['name' => 'Usuário Teste', 'password' => 'password'],
        );

        $this->call(ProviderSeeder::class);
    }
}
