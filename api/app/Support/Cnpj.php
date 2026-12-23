<?php

namespace App\Support;

use Illuminate\Support\Str;

/**
 * Aceita o CNPJ numérico e o alfanumérico, com ou sem pontuação.
 */
class Cnpj
{
    private const FORMAT = '/^[A-Z0-9]{2}\.?[A-Z0-9]{3}\.?[A-Z0-9]{3}\/?[A-Z0-9]{4}-?[0-9]{2}$/D';

    public static function isValid(string $value): bool
    {
        $value = Str::upper($value);

        if (preg_match(self::FORMAT, $value) !== 1) {
            return false;
        }

        $cnpj = str_replace(['.', '/', '-'], '', $value);

        // Sequências como 00000000000000 passam no cálculo, mas não são CNPJs.
        if (count(array_unique(str_split($cnpj))) === 1) {
            return false;
        }

        $base = substr($cnpj, 0, 12);
        $firstDigit = self::checkDigit($base);

        return $cnpj === $base.$firstDigit.self::checkDigit($base.$firstDigit);
    }

    /**
     * Módulo 11 com pesos de 2 a 9, da direita para a esquerda. Letras valem o código ASCII menos 48.
     */
    private static function checkDigit(string $characters): int
    {
        $sum = 0;

        foreach (str_split(strrev($characters)) as $index => $character) {
            $sum += (ord($character) - 48) * ($index % 8 + 2);
        }

        $remainder = $sum % 11;

        return $remainder < 2 ? 0 : 11 - $remainder;
    }
}
