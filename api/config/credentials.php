<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Mascaramento de segredos
    |--------------------------------------------------------------------------
    |
    | Quando ativo, valores de parâmetros `password` são devolvidos mascarados
    | pela API. Desative apenas para conferir valores em ambiente local.
    |
    */

    'mask_secret_values' => (bool) env('MASK_SECRET_VALUES', true),

];
