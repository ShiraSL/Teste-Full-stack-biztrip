<?php

namespace Tests\Feature\Api\V1;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\TestWith;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_returns_a_working_token_without_data_wrapper(): void
    {
        $user = User::factory()->create();

        $response = $this->postJson('/api/v1/login', ['email' => $user->email, 'password' => 'password'])
            ->assertOk()
            ->assertExactJsonStructure([
                'token' => ['type', 'value', 'created_at'],
                'user' => ['uuid', 'name', 'email'],
            ])
            ->assertJsonPath('token.type', 'Bearer')
            ->assertJsonPath('user.uuid', $user->uuid);

        $this->withToken($response->json('token.value'))
            ->getJson('/api/v1/me')
            ->assertOk()
            ->assertExactJson(['uuid' => $user->uuid, 'name' => $user->name, 'email' => $user->email]);
    }

    public function test_login_rejects_a_wrong_password(): void
    {
        $user = User::factory()->create();

        $this->postJson('/api/v1/login', ['email' => $user->email, 'password' => 'errada'])
            ->assertUnauthorized()
            ->assertExactJson(['message' => 'Credenciais inválidas.']);
    }

    public function test_login_validates_the_payload(): void
    {
        $this->postJson('/api/v1/login', ['email' => ['x']])
            ->assertUnprocessable()
            ->assertJsonPath('message', 'Os dados informados são inválidos.')
            ->assertJsonPath('errors.password.0', 'O campo senha é obrigatório.')
            ->assertJsonValidationErrors(['email']);
    }

    public function test_login_is_rate_limited_per_account(): void
    {
        $payload = ['email' => 'alguem@example.com', 'password' => 'errada'];

        for ($attempt = 1; $attempt <= 10; $attempt++) {
            $this->postJson('/api/v1/login', $payload)->assertUnauthorized();
        }

        $this->postJson('/api/v1/login', $payload)->assertTooManyRequests();
    }

    public function test_logout_revokes_the_current_token(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('api')->plainTextToken;

        $this->withToken($token)->postJson('/api/v1/logout')->assertNoContent();

        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_token_expires_after_the_configured_time(): void
    {
        $token = User::factory()->create()->createToken('api')->plainTextToken;

        $this->travel(479)->minutes();
        $this->withToken($token)->getJson('/api/v1/me')->assertOk();

        $this->app['auth']->forgetGuards();
        $this->travel(2)->minutes();
        $this->withToken($token)->getJson('/api/v1/me')->assertUnauthorized();
    }

    #[TestWith(['POST', '/logout'])]
    #[TestWith(['GET', '/me'])]
    #[TestWith(['GET', '/providers'])]
    #[TestWith(['GET', '/credentials/providers/x/parameters'])]
    #[TestWith(['POST', '/credentials/providers/x'])]
    #[TestWith(['GET', '/credentials'])]
    #[TestWith(['GET', '/credentials/x'])]
    #[TestWith(['PUT', '/credentials/x'])]
    #[TestWith(['PATCH', '/credentials/x/inactive'])]
    #[TestWith(['PATCH', '/credentials/x/active'])]
    public function test_protected_routes_return_json_401_even_without_accept_header(string $method, string $path): void
    {
        $this->call($method, "/api/v1{$path}")
            ->assertUnauthorized()
            ->assertExactJson(['message' => 'Unauthenticated.']);
    }
}
