<?php

namespace App\Http\Requests\Api\V1;

use App\Models\Provider;
use App\Services\ParameterValueValidator;
use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class StoreCredentialRequest extends FormRequest
{
    /**
     * @var array<int, string|null>
     */
    private array $valuesByParameterId = [];

    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            'description' => ['required', 'string', 'max:255'],
            'service_type' => ['required', 'string', Rule::in($this->provider()->supportedServiceTypes())],
            'parameters' => ['present', 'array', 'list'],
            'parameters.*' => ['array'],
            'parameters.*.credential_parameter_uuid' => ['required', 'string', 'distinct:ignore_case'],
            'parameters.*.value' => ['present'],
        ];
    }

    /**
     * @return list<Closure>
     */
    public function after(ParameterValueValidator $valueValidator): array
    {
        return [
            function (Validator $validator) use ($valueValidator): void {
                if (! $this->provider()->active) {
                    $validator->errors()->add('provider', 'Este fornecedor está inativo e não aceita novas credenciais.');
                }

                if ($validator->errors()->hasAny(['parameters', 'parameters.*'])) {
                    return;
                }

                $parameters = $this->provider()->parameters;
                $parametersByUuid = $parameters->keyBy('uuid');
                $sentParameterIds = [];

                foreach ($this->input('parameters') as $index => $item) {
                    $parameter = $parametersByUuid->get(mb_strtolower($item['credential_parameter_uuid']));

                    if ($parameter === null) {
                        $validator->errors()->add(
                            "parameters.{$index}.credential_parameter_uuid",
                            'O parâmetro informado não pertence a este fornecedor.',
                        );

                        continue;
                    }

                    $sentParameterIds[] = $parameter->id;
                    $error = $valueValidator->errorFor($parameter, $item['value']);

                    if ($error !== null) {
                        $validator->errors()->add("parameters.{$index}.value", $error);

                        continue;
                    }

                    $this->valuesByParameterId[$parameter->id] = $valueValidator->normalize($parameter, $item['value']);
                }

                foreach ($parameters->where('required', true)->whereNotIn('id', $sentParameterIds) as $missing) {
                    $validator->errors()->add('parameters', $valueValidator->requiredMessage($missing));
                }
            },
        ];
    }

    /**
     * @return array<int, string|null>
     */
    public function valuesByParameterId(): array
    {
        return $this->valuesByParameterId;
    }

    private function provider(): Provider
    {
        /** @var Provider $provider */
        $provider = $this->route('provider');

        return $provider;
    }
}
