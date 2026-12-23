<?php

return [

    'array' => 'O campo :attribute deve ser uma lista.',
    'distinct' => 'O campo :attribute está repetido.',
    'email' => 'O campo :attribute deve ser um e-mail válido.',
    'in' => 'O valor de :attribute não é aceito por este fornecedor.',
    'integer' => 'O campo :attribute deve ser um número inteiro.',
    'list' => 'O campo :attribute deve ser uma lista.',
    'max' => [
        'numeric' => 'O campo :attribute não pode ser maior que :max.',
        'string' => 'O campo :attribute não pode ter mais de :max caracteres.',
    ],
    'min' => [
        'numeric' => 'O campo :attribute deve ser no mínimo :min.',
    ],
    'present' => 'O campo :attribute deve ser enviado.',
    'required' => 'O campo :attribute é obrigatório.',
    'string' => 'O campo :attribute deve ser um texto.',

    'attributes' => [
        'credentials' => 'valores',
        'credentials.*.uuid' => 'identificador do valor',
        'credentials.*.value' => 'valor',
        'description' => 'nome da credencial',
        'email' => 'e-mail',
        'name' => 'nome',
        'page' => 'página',
        'parameters' => 'parâmetros',
        'parameters.*.credential_parameter_uuid' => 'identificador do parâmetro',
        'parameters.*.value' => 'valor',
        'password' => 'senha',
        'provider' => 'fornecedor',
        'service_type' => 'tipo de serviço',
    ],

];
