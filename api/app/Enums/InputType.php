<?php

namespace App\Enums;

enum InputType: string
{
    case Text = 'text';
    case Password = 'password';
    case Number = 'number';
    case Email = 'email';
    case Url = 'url';

    public function isSecret(): bool
    {
        return $this === self::Password;
    }
}
