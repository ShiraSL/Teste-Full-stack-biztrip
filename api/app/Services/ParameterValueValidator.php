<?php

namespace App\Services;

use App\Enums\InputType;
use App\Models\CredentialParameter;
use App\Support\Cnpj;
use Illuminate\Support\Str;

/**
 * Único ponto com as regras de valor por `input_type`.
 */
class ParameterValueValidator
{
    /**
     * Converte o valor recebido no formato persistido. Vazio vira null.
     * Segredos preservam espaços, que podem fazer parte da senha.
     */
    public function normalize(CredentialParameter $parameter, mixed $value): ?string
    {
        if (! is_string($value) && ! is_int($value) && ! is_float($value)) {
            return null;
        }

        $value = (string) $value;
        $trimmed = Str::trim($value);

        if ($trimmed === '') {
            return null;
        }

        return $parameter->input_type->isSecret() ? $value : $trimmed;
    }

    /**
     * Devolve a mensagem de erro, ou null quando o valor é válido.
     */
    public function errorFor(CredentialParameter $parameter, mixed $value): ?string
    {
        if (is_bool($value) || is_array($value)) {
            return "O campo {$parameter->title} deve ser um texto.";
        }

        $normalized = $this->normalize($parameter, $value);

        if ($normalized === null) {
            return $parameter->required ? $this->requiredMessage($parameter) : null;
        }

        return match ($parameter->input_type) {
            InputType::Text, InputType::Password => null,
            InputType::Number => is_numeric($normalized)
                ? null
                : "O campo {$parameter->title} deve ser um número válido.",
            InputType::Email => filter_var($normalized, FILTER_VALIDATE_EMAIL) !== false
                ? null
                : "O campo {$parameter->title} deve ser um e-mail válido.",
            InputType::Url => Str::isUrl($normalized, ['http', 'https'])
                ? null
                : "O campo {$parameter->title} deve ser uma URL válida, com http:// ou https://.",
            InputType::Cnpj => Cnpj::isValid($normalized)
                ? null
                : "O campo {$parameter->title} deve ser um CNPJ válido.",
        };
    }

    public function requiredMessage(CredentialParameter $parameter): string
    {
        return "O campo {$parameter->title} é obrigatório.";
    }
}
