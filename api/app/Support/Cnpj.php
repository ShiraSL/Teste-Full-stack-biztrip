<?php

namespace App\Support;

/**
 * Aceita o CNPJ numérico, com ou sem pontuação (ADR-12).
 */
class Cnpj
{
    private const FORMAT = '/^\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}$/D';

    public static function isValid(string $value): bool
    {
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
     * Módulo 11 com pesos de 2 a 9, da direita para a esquerda.
     */
    private static function checkDigit(string $digits): int
    {
        $sum = 0;

        foreach (str_split(strrev($digits)) as $index => $digit) {
            $sum += (int) $digit * ($index % 8 + 2);
        }

        $remainder = $sum % 11;

        return $remainder < 2 ? 0 : 11 - $remainder;
    }
}
