# ADR-12 — Tipo de campo cnpj (extra)

- **Status:** Aceito
- **Complementa:** [ADR-11](0011-estrategia-de-validacao-de-input-type.md)

## Decisão

Acrescentar `cnpj` aos valores de `input_type`. A API e o front-end conferem os dígitos verificadores, com ou sem
pontuação. O formulário só aceita números e aplica a pontuação durante a digitação; a API salva o valor como recebe.

O CNPJ alfanumérico não é aceito, por decisão do responsável pelo projeto.

Os cinco tipos do desafio (`text`, `password`, `number`, `email`, `url`) continuam iguais.

## Justificativa / Impacto

Um CNPJ cadastrado como `text` aceitava qualquer texto. Validar pelo nome do campo ou pelo fornecedor quebraria o
dinamismo; com um tipo próprio, qualquer fornecedor pode usar a regra só com dados.

Um fornecedor novo continua sem exigir código. Um tipo novo exige: o enum `InputType`, a regra em
`ParameterValueValidator`, uma migration (o banco restringe os tipos aceitos), `credentialForm.ts` e o contrato.
