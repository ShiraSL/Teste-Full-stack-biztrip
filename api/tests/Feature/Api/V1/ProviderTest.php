<?php

namespace Tests\Feature\Api\V1;

use App\Models\Provider;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ProviderTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Sanctum::actingAs(User::factory()->create());
    }

    public function test_seeding_twice_does_not_duplicate_records(): void
    {
        $this->seed(DatabaseSeeder::class);
        $this->seed(DatabaseSeeder::class);

        $this->assertDatabaseCount('providers', 3);
        $this->assertDatabaseCount('provider_service_types', 3);
        $this->assertDatabaseCount('credential_parameters', 8);
        $this->assertSame(1, User::where('email', 'teste@biztrip.com.br')->count());
    }

    public function test_index_lists_providers_inside_data(): void
    {
        $provider = Provider::factory()->create();

        $this->getJson('/api/v1/providers')
            ->assertOk()
            ->assertExactJson(['data' => [[
                'uuid' => $provider->uuid,
                'name' => $provider->name,
                'slug' => $provider->slug,
                'logo' => $provider->logo,
                'service_type' => 'hotel',
                'active' => true,
            ]]]);
    }

    public function test_index_filters_by_primary_and_additional_service_types(): void
    {
        $primary = Provider::factory()->create(['name' => 'A', 'service_type' => 'hotel']);
        $additional = Provider::factory()->create(['name' => 'B', 'service_type' => 'airway']);
        $additional->serviceTypes()->create(['service_type' => 'hotel']);
        Provider::factory()->create(['service_type' => 'road']);

        $response = $this->getJson('/api/v1/providers?service_type=hotel')->assertOk();

        $this->assertSame([$primary->uuid, $additional->uuid], $response->json('data.*.uuid'));
    }

    public function test_parameters_come_from_the_database_in_order(): void
    {
        $this->seed(DatabaseSeeder::class);
        $provider = Provider::where('slug', 'hotel-prime')->sole();

        $this->getJson("/api/v1/credentials/providers/{$provider->uuid}/parameters")
            ->assertOk()
            ->assertJsonPath('data.service_types', ['hotel'])
            ->assertJsonPath('data.parameters.*.title', ['API Key', 'Secret', 'URL de callback'])
            ->assertJsonPath('data.parameters.*.required', [true, true, false])
            ->assertExactJsonStructure(['data' => [
                'service_types',
                'parameters' => ['*' => ['uuid', 'title', 'description', 'input_type', 'required']],
            ]]);
    }

    public function test_unknown_or_malformed_provider_returns_404(): void
    {
        foreach (['00000000-0000-0000-0000-000000000000', 'nao-e-uuid'] as $uuid) {
            $this->getJson("/api/v1/credentials/providers/{$uuid}/parameters")
                ->assertNotFound()
                ->assertExactJson(['message' => 'Recurso não encontrado.']);
        }
    }
}
