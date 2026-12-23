<?php

namespace App\Services;

use App\Models\Credential;
use App\Models\Provider;
use Illuminate\Support\Facades\DB;

class CredentialService
{
    /**
     * Cria uma linha para cada parâmetro do fornecedor. Os não informados ficam
     * com null, para que possam ser preenchidos depois na edição (ADR-07).
     *
     * @param  array{description: string, service_type: string}  $attributes
     * @param  array<int, string|null>  $valuesByParameterId
     */
    public function create(Provider $provider, array $attributes, array $valuesByParameterId): Credential
    {
        return DB::transaction(function () use ($provider, $attributes, $valuesByParameterId): Credential {
            $credential = $provider->credentials()->create($attributes);

            foreach ($provider->parameters as $parameter) {
                $credentialValue = $credential->credentialValues()->make();
                $credentialValue->parameter()->associate($parameter);
                $credentialValue->setPlainValue($valuesByParameterId[$parameter->id] ?? null)->save();
            }

            return $credential->load(Credential::RESPONSE_RELATIONS);
        });
    }

    /**
     * Altera apenas os atributos e valores informados.
     *
     * @param  array{description?: string, service_type?: string}  $attributes
     * @param  array<int, string|null>  $valuesByCredentialValueId
     */
    public function update(Credential $credential, array $attributes, array $valuesByCredentialValueId): Credential
    {
        return DB::transaction(function () use ($credential, $attributes, $valuesByCredentialValueId): Credential {
            $credential->update($attributes);

            $credentialValues = $credential->credentialValues()
                ->with('parameter')
                ->whereKey(array_keys($valuesByCredentialValueId))
                ->get();

            foreach ($credentialValues as $credentialValue) {
                $credentialValue->setPlainValue($valuesByCredentialValueId[$credentialValue->id])->save();
            }

            return $credential->load(Credential::RESPONSE_RELATIONS);
        });
    }
}
