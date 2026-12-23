<?php

namespace App\Http\Requests\Api\V1;

use App\Models\Credential;
use App\Models\CredentialValue;
use App\Services\ParameterValueValidator;
use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class UpdateCredentialRequest extends FormRequest
{
    /**
     * @var array<int, string|null>
     */
    private array $valuesByCredentialValueId = [];

    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            'description' => ['sometimes', 'required', 'string', 'max:255'],
            'service_type' => [
                'sometimes',
                'required',
                'string',
                Rule::in($this->credential()->provider->supportedServiceTypes()),
            ],
            'credentials' => ['sometimes', 'array', 'list'],
            'credentials.*' => ['array'],
            'credentials.*.uuid' => ['required', 'string', 'distinct:ignore_case'],
            'credentials.*.value' => ['present'],
        ];
    }

    /**
     * @return list<Closure>
     */
    public function after(ParameterValueValidator $valueValidator): array
    {
        return [
            function (Validator $validator) use ($valueValidator): void {
                if ($validator->errors()->hasAny(['credentials', 'credentials.*'])) {
                    return;
                }

                $valuesByUuid = $this->credential()->credentialValues()->with('parameter')->get()->keyBy('uuid');

                foreach ($this->input('credentials', []) as $index => $item) {
                    $credentialValue = $valuesByUuid->get(mb_strtolower($item['uuid']));

                    if ($credentialValue === null) {
                        $validator->errors()->add(
                            "credentials.{$index}.uuid",
                            'O valor informado não pertence a esta credencial.',
                        );

                        continue;
                    }

                    if ($this->keepsStoredSecret($credentialValue, $item['value'])) {
                        continue;
                    }

                    $parameter = $credentialValue->parameter;
                    $error = $valueValidator->errorFor($parameter, $item['value']);

                    if ($error !== null) {
                        $validator->errors()->add("credentials.{$index}.value", $error);

                        continue;
                    }

                    $this->valuesByCredentialValueId[$credentialValue->id] = $valueValidator->normalize($parameter, $item['value']);
                }
            },
        ];
    }

    /**
     * @return array<int, string|null>
     */
    public function valuesByCredentialValueId(): array
    {
        return $this->valuesByCredentialValueId;
    }

    /**
     * A máscara reenviada pelo cliente significa "não alterar" (ADR-06).
     */
    private function keepsStoredSecret(CredentialValue $credentialValue, mixed $value): bool
    {
        return $credentialValue->parameter->input_type->isSecret()
            && $credentialValue->value !== null
            && $value === CredentialValue::MASK;
    }

    private function credential(): Credential
    {
        /** @var Credential $credential */
        $credential = $this->route('credential');

        return $credential;
    }
}
