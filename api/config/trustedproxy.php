<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Proxies confiáveis
    |--------------------------------------------------------------------------
    |
    | Atrás de um proxy, use "*" para que o limite de login considere o IP do
    | visitante e as URLs saiam em https. Sem proxy, deixe vazio: do contrário,
    | qualquer cliente poderia informar um IP falso.
    |
    */

    'proxies' => env('TRUSTED_PROXIES'),

];
