<?php

namespace Tests\Feature\Api\V1;

use App\Enums\InputType;
use App\Models\Credential;
use App\Models\CredentialParameter;
use App\Models\CredentialValue;
use App\Models\Provider;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Testing\TestResponse;
use Laravel\Sanctum\Sanctum;
use PHPUnit\Framework\Attributes\TestWith;
use Symfony\Component\HttpFoundation\Response;
use Tests\TestCase;

class CredentialTest extends TestCase
{
    use RefreshDatabase;

    private Provider $hotel;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(DatabaseSeeder::class);
        $this->hotel = Provider::where('slug', 'hotel-prime')->sole();
        Sanctum::actingAs(User::sole());
    }

    public function test_store_encrypts_and_masks_secrets_and_keeps_omitted_optionals_as_null(): void
    {
        $response = $this->storeHotelCredential(secret: ' meu-secret ')
            ->assertCreated()
            ->assertExactJsonStructure([
                'credential_uuid', 'description', 'service_type', 'active',
                'provider' => ['uuid', 'name', 'slug', 'logo', 'service_type', 'active'],
                'credential_values' => ['*' => [
                    'uuid', 'name', 'value',
                    'parameter' => ['uuid', 'title', 'input_type', 'description', 'required'],
                ]],
            ])
            ->assertJsonPath('active', true)
            ->assertJsonPath('credential_values.*.name', ['API Key', 'Secret', 'URL de callback'])
            ->assertJsonPath('credential_values.*.value', ['minha-api-key', '••••••••', null]);

        $secret = CredentialValue::where('uuid', $response->json('credential_values.1.uuid'))->sole();
        $this->assertStringNotContainsString('meu-secret', (string) $secret->value);
        $this->assertSame(' meu-secret ', $secret->plainValue());
    }

    public function test_store_rejects_a_parameter_from_another_provider_and_persists_nothing(): void
    {
        $foreign = Provider::where('slug', 'voa-brasil')->sole()->parameters()->firstOrFail();

        $this->postJson("/api/v1/credentials/providers/{$this->hotel->uuid}", [
            'description' => 'Inválida',
            'service_type' => 'hotel',
            'parameters' => [['credential_parameter_uuid' => $foreign->uuid, 'value' => 'x']],
        ])
            ->assertUnprocessable()
            ->assertJsonPath('errors.parameters', ['O campo API Key é obrigatório.', 'O campo Secret é obrigatório.'])
            ->assertJsonValidationErrors(['parameters.0.credential_parameter_uuid']);

        $this->assertDatabaseCount('credentials', 0);
        $this->assertDatabaseCount('credential_values', 0);
    }

    public function test_store_rejects_duplicated_parameters_and_unsupported_service_type(): void
    {
        $uuid = $this->parameter('API Key')->uuid;

        $this->postJson("/api/v1/credentials/providers/{$this->hotel->uuid}", [
            'description' => 'Duplicada',
            'service_type' => 'airway',
            'parameters' => [
                ['credential_parameter_uuid' => $uuid, 'value' => 'a'],
                ['credential_parameter_uuid' => mb_strtoupper($uuid), 'value' => 'b'],
            ],
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['service_type', 'parameters.1.credential_parameter_uuid']);
    }

    public function test_store_requires_the_base_fields(): void
    {
        $this->postJson("/api/v1/credentials/providers/{$this->hotel->uuid}")
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['description', 'service_type', 'parameters']);
    }

    #[TestWith(['number', 'abc', 'O campo Campo deve ser um número válido.'])]
    #[TestWith(['email', 'email@', 'O campo Campo deve ser um e-mail válido.'])]
    #[TestWith(['url', 'nao-e-url', 'O campo Campo deve ser uma URL válida, com http:// ou https://.'])]
    #[TestWith(['url', 'ftp://example.com', 'O campo Campo deve ser uma URL válida, com http:// ou https://.'])]
    #[TestWith(['cnpj', '12.345.678/0001-90', 'O campo Campo deve ser um CNPJ válido.'])]
    #[TestWith(['cnpj', '12.ABC.345/01DE-35', 'O campo Campo deve ser um CNPJ válido.'])]
    #[TestWith(['cnpj', '00000000000000', 'O campo Campo deve ser um CNPJ válido.'])]
    #[TestWith(['cnpj', '123', 'O campo Campo deve ser um CNPJ válido.'])]
    #[TestWith(['text', '   ', 'O campo Campo é obrigatório.'])]
    #[TestWith(['password', null, 'O campo Campo é obrigatório.'])]
    #[TestWith(['text', ['x'], 'O campo Campo deve ser um texto.'])]
    public function test_store_rejects_values_that_do_not_match_the_input_type(string $type, mixed $value, string $message): void
    {
        $this->storeSingleParameter($type, $value)
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['parameters.0.value' => $message]);
    }

    #[TestWith(['number', '0', '0'])]
    #[TestWith(['number', 12.5, '12.5'])]
    #[TestWith(['email', 'a@example.com', 'a@example.com'])]
    #[TestWith(['url', ' https://example.com/cb ', 'https://example.com/cb'])]
    #[TestWith(['cnpj', ' 12.345.678/0001-95 ', '12.345.678/0001-95'])]
    #[TestWith(['cnpj', '12345678000195', '12345678000195'])]
    public function test_store_accepts_values_that_match_the_input_type(string $type, mixed $value, string $stored): void
    {
        $this->storeSingleParameter($type, $value)
            ->assertCreated()
            ->assertJsonPath('credential_values.0.value', $stored);
    }

    public function test_index_combines_filters_and_paginates(): void
    {
        Credential::factory()->count(15)->for($this->hotel)->create(['description' => 'Conta PRINCIPAL']);
        Credential::factory()->count(5)->for($this->hotel)->create(['description' => 'Outra']);
        Credential::factory()->count(5)->create(['description' => 'Conta principal']);

        $this->getJson('/api/v1/credentials?name=principal&provider=hotel%20p&page=2')
            ->assertOk()
            ->assertJsonCount(5, 'data')
            ->assertJsonPath('meta', ['current_page' => 2, 'last_page' => 2, 'per_page' => 10, 'total' => 15]);
    }

    public function test_index_treats_like_wildcards_literally_and_validates_page(): void
    {
        Credential::factory()->for($this->hotel)->create(['description' => 'Desconto 100%']);
        Credential::factory()->for($this->hotel)->create(['description' => 'Desconto 1000']);

        $this->getJson('/api/v1/credentials?name=100%25')->assertOk()->assertJsonPath('meta.total', 1);
        $this->getJson('/api/v1/credentials?page=0')->assertUnprocessable()->assertJsonValidationErrors(['page']);
    }

    public function test_index_query_count_does_not_grow_with_the_number_of_credentials(): void
    {
        $this->storeHotelCredential()->assertCreated();
        $single = $this->countIndexQueries();

        for ($created = 1; $created < 5; $created++) {
            $this->storeHotelCredential()->assertCreated();
        }

        $this->assertSame($single, $this->countIndexQueries());
    }

    public function test_show_returns_the_credential_or_404(): void
    {
        $uuid = $this->storeHotelCredential()->json('credential_uuid');

        $this->getJson("/api/v1/credentials/{$uuid}")->assertOk()->assertJsonPath('credential_uuid', $uuid);
        $this->getJson('/api/v1/credentials/nao-e-uuid')->assertNotFound();
    }

    public function test_update_changes_values_and_fills_an_optional_left_empty_on_creation(): void
    {
        $created = $this->storeHotelCredential()->json();

        $this->putJson("/api/v1/credentials/{$created['credential_uuid']}", [
            'description' => 'Conta reserva',
            'credentials' => [
                ['uuid' => $created['credential_values'][0]['uuid'], 'value' => 'nova-api-key'],
                ['uuid' => $created['credential_values'][2]['uuid'], 'value' => 'https://example.com/cb'],
            ],
        ])
            ->assertOk()
            ->assertJsonMissingPath('data')
            ->assertJsonPath('description', 'Conta reserva')
            ->assertJsonPath('service_type', 'hotel')
            ->assertJsonPath('credential_values.*.value', ['nova-api-key', '••••••••', 'https://example.com/cb']);
    }

    public function test_update_preserves_a_masked_secret_and_replaces_a_new_one(): void
    {
        $created = $this->storeHotelCredential(secret: 'segredo-real')->json();
        $url = "/api/v1/credentials/{$created['credential_uuid']}";
        $secretUuid = $created['credential_values'][1]['uuid'];
        $secret = CredentialValue::where('uuid', $secretUuid)->sole();

        $this->putJson($url, ['credentials' => [['uuid' => $secretUuid, 'value' => '••••••••']]])->assertOk();
        $this->assertSame('segredo-real', $secret->refresh()->plainValue());

        $this->putJson($url, ['credentials' => [['uuid' => $secretUuid, 'value' => 'novo']]])
            ->assertOk()
            ->assertJsonPath('credential_values.1.value', '••••••••');
        $this->assertSame('novo', $secret->refresh()->plainValue());

        $this->putJson($url, ['credentials' => [['uuid' => $secretUuid, 'value' => '']]])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['credentials.0.value' => 'O campo Secret é obrigatório.']);
    }

    public function test_update_rejects_a_value_from_another_credential_and_changes_neither(): void
    {
        $first = $this->storeHotelCredential()->json();
        $second = $this->storeHotelCredential()->json();

        $this->putJson("/api/v1/credentials/{$first['credential_uuid']}", [
            'description' => 'Alterada',
            'credentials' => [['uuid' => $second['credential_values'][0]['uuid'], 'value' => 'invasor']],
        ])->assertUnprocessable()->assertJsonValidationErrors(['credentials.0.uuid']);

        $this->getJson("/api/v1/credentials/{$first['credential_uuid']}")->assertExactJson($first);
        $this->getJson("/api/v1/credentials/{$second['credential_uuid']}")->assertExactJson($second);
    }

    public function test_provider_inserted_only_in_the_database_works_end_to_end(): void
    {
        $locaFast = Provider::factory()->create(['name' => 'LocaFast', 'service_type' => 'rental']);
        CredentialParameter::factory()->for($locaFast)->required()->create(['title' => 'CNPJ']);

        $this->getJson('/api/v1/providers?service_type=rental')->assertOk()->assertJsonPath('data.*.name', ['LocaFast']);

        $parameter = $this->getJson("/api/v1/credentials/providers/{$locaFast->uuid}/parameters")
            ->assertOk()
            ->assertJsonPath('data.service_types', ['rental'])
            ->assertJsonPath('data.parameters.0.required', true)
            ->json('data.parameters.0');

        $uuid = $this->postJson("/api/v1/credentials/providers/{$locaFast->uuid}", [
            'description' => 'LocaFast principal',
            'service_type' => 'rental',
            'parameters' => [['credential_parameter_uuid' => $parameter['uuid'], 'value' => '12.345.678/0001-90']],
        ])->assertCreated()->json('credential_uuid');

        $this->getJson("/api/v1/credentials/{$uuid}")
            ->assertOk()
            ->assertJsonPath('credential_values.0.name', 'CNPJ')
            ->assertJsonPath('credential_values.0.value', '12.345.678/0001-90');
    }

    public function test_provider_without_parameters_can_have_a_credential(): void
    {
        $provider = Provider::factory()->create(['service_type' => 'rental']);

        $uuid = $this->postJson("/api/v1/credentials/providers/{$provider->uuid}", [
            'description' => 'Sem parâmetros',
            'service_type' => 'rental',
            'parameters' => [],
        ])->assertCreated()->assertJsonPath('credential_values', [])->json('credential_uuid');

        $this->putJson("/api/v1/credentials/{$uuid}", ['description' => 'Editada', 'credentials' => []])
            ->assertOk()
            ->assertJsonPath('description', 'Editada');
    }

    public function test_store_requires_each_required_parameter_when_the_list_is_empty(): void
    {
        $this->postJson("/api/v1/credentials/providers/{$this->hotel->uuid}", [
            'description' => 'Vazia',
            'service_type' => 'hotel',
            'parameters' => [],
        ])
            ->assertUnprocessable()
            ->assertJsonPath('errors.parameters', ['O campo API Key é obrigatório.', 'O campo Secret é obrigatório.']);
    }

    public function test_inactive_provider_rejects_new_credentials_and_keeps_existing_ones_editable(): void
    {
        $uuid = $this->storeHotelCredential()->assertCreated()->json('credential_uuid');
        $this->hotel->update(['active' => false]);

        $this->storeHotelCredential()
            ->assertUnprocessable()
            ->assertJsonPath('errors.provider', ['Este fornecedor está inativo e não aceita novas credenciais.']);

        $this->assertDatabaseCount('credentials', 1);
        $this->putJson("/api/v1/credentials/{$uuid}", ['description' => 'Editada'])->assertOk();
    }

    public function test_store_accepts_an_additional_service_type_of_the_provider(): void
    {
        $provider = Provider::factory()->create(['service_type' => 'airway']);
        $provider->serviceTypes()->create(['service_type' => 'hotel']);
        $parameter = CredentialParameter::factory()->for($provider)->create();

        $this->postJson("/api/v1/credentials/providers/{$provider->uuid}", [
            'description' => 'Dois serviços',
            'service_type' => 'hotel',
            'parameters' => [['credential_parameter_uuid' => $parameter->uuid, 'value' => 'x']],
        ])->assertCreated()->assertJsonPath('service_type', 'hotel');
    }

    public function test_update_can_clear_an_optional_value(): void
    {
        $credential = Credential::factory()->for($this->hotel)->create();
        $value = CredentialValue::factory()->for($credential)
            ->for($this->parameter('URL de callback'), 'parameter')
            ->create(['value' => 'https://example.com/cb']);

        $this->putJson("/api/v1/credentials/{$credential->uuid}", [
            'credentials' => [['uuid' => $value->uuid, 'value' => null]],
        ])->assertOk();

        $this->assertDatabaseHas('credential_values', ['uuid' => $value->uuid, 'value' => null]);
    }

    public function test_update_validates_fields_and_values(): void
    {
        $created = $this->storeHotelCredential()->json();
        $url = "/api/v1/credentials/{$created['credential_uuid']}";
        $callbackUuid = $created['credential_values'][2]['uuid'];

        $this->putJson($url, [
            'description' => str_repeat('a', 256),
            'service_type' => 'airway',
            'credentials' => [['uuid' => $callbackUuid, 'value' => 'nao-e-url']],
        ])->assertUnprocessable()->assertJsonValidationErrors([
            'description' => 'O campo nome da credencial não pode ter mais de 255 caracteres.',
            'service_type' => 'O valor de tipo de serviço não é aceito por este fornecedor.',
            'credentials.0.value' => 'O campo URL de callback deve ser uma URL válida',
        ]);

        $this->putJson($url, ['credentials' => [
            ['uuid' => $callbackUuid, 'value' => null],
            ['uuid' => $callbackUuid, 'value' => null],
        ]])->assertUnprocessable()->assertJsonValidationErrors(['credentials.1.uuid']);

        $this->getJson($url)->assertExactJson($created);
    }

    public function test_secrets_are_returned_in_plain_text_when_masking_is_disabled(): void
    {
        config(['credentials.mask_secret_values' => false]);

        $this->storeHotelCredential(secret: 'visivel')
            ->assertCreated()
            ->assertJsonPath('credential_values.1.value', 'visivel');
    }

    #[TestWith(['get', ''])]
    #[TestWith(['put', ''])]
    #[TestWith(['patch', '/inactive'])]
    #[TestWith(['patch', '/active'])]
    public function test_unknown_credential_returns_404(string $method, string $suffix): void
    {
        foreach (['00000000-0000-0000-0000-000000000000', 'nao-e-uuid'] as $uuid) {
            $this->json($method, "/api/v1/credentials/{$uuid}{$suffix}")
                ->assertNotFound()
                ->assertExactJson(['message' => 'Recurso não encontrado.']);
        }
    }

    public function test_activation_and_inactivation_are_idempotent(): void
    {
        $credential = Credential::factory()->for($this->hotel)->create();

        foreach (['inactive' => false, 'active' => true] as $action => $expected) {
            for ($call = 1; $call <= 2; $call++) {
                $this->patchJson("/api/v1/credentials/{$credential->uuid}/{$action}")->assertNoContent();
                $this->assertSame($expected, $credential->refresh()->active);
            }
        }
    }

    /**
     * @return TestResponse<Response>
     */
    private function storeHotelCredential(string $secret = 'meu-secret'): TestResponse
    {
        return $this->postJson("/api/v1/credentials/providers/{$this->hotel->uuid}", [
            'description' => 'Hotel Prime - conta principal',
            'service_type' => 'hotel',
            'parameters' => [
                ['credential_parameter_uuid' => $this->parameter('API Key')->uuid, 'value' => 'minha-api-key'],
                ['credential_parameter_uuid' => $this->parameter('Secret')->uuid, 'value' => $secret],
            ],
        ]);
    }

    /**
     * @return TestResponse<Response>
     */
    private function storeSingleParameter(string $type, mixed $value): TestResponse
    {
        $provider = Provider::factory()->create(['service_type' => 'rental']);
        $parameter = CredentialParameter::factory()->for($provider)->required()
            ->ofType(InputType::from($type))->create(['title' => 'Campo']);

        return $this->postJson("/api/v1/credentials/providers/{$provider->uuid}", [
            'description' => 'LocaFast',
            'service_type' => 'rental',
            'parameters' => [['credential_parameter_uuid' => $parameter->uuid, 'value' => $value]],
        ]);
    }

    private function parameter(string $title): CredentialParameter
    {
        return $this->hotel->parameters()->where('title', $title)->sole();
    }

    private function countIndexQueries(): int
    {
        DB::flushQueryLog();
        DB::enableQueryLog();
        $this->getJson('/api/v1/credentials')->assertOk();
        DB::disableQueryLog();

        return count(DB::getQueryLog());
    }
}
