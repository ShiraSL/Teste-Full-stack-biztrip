import { describe, expect, it } from 'vitest'
import type { InputType } from '../../api/types'
import { makeParameter } from '../../test/fixtures'
import { buildDynamicSchema, mapApiErrors, type DynamicFormField } from './credentialForm'

function isValid(inputType: InputType, value: string, overrides: { required?: boolean; hasStoredSecret?: boolean } = {}) {
  const { required = true, hasStoredSecret = false } = overrides
  const field: DynamicFormField = {
    key: 'campo',
    parameter: makeParameter({ input_type: inputType, required }),
    hasStoredSecret,
  }

  return buildDynamicSchema([field]).isValid({
    provider: 'p',
    description: 'd',
    service_type: 's',
    values: { campo: value },
  })
}

describe('buildDynamicSchema', () => {
  it.each<[InputType, string]>([
    ['text', 'abc'],
    ['number', '0'],
    ['number', '-12.5'],
    ['email', 'a@example.com'],
    ['url', 'https://example.com/cb?x=1'],
    ['cnpj', '12.345.678/0001-95'],
    ['cnpj', '12345678000195'],
    ['cnpj', '12.abc.345/01de-35'],
  ])('aceita %s com "%s"', async (inputType, value) => {
    expect(await isValid(inputType, value)).toBe(true)
  })

  it.each<[InputType, string]>([
    ['text', '   '],
    ['number', 'abc'],
    ['number', '12abc'],
    ['email', 'email@'],
    ['url', 'nao-e-url'],
    ['url', 'ftp://example.com'],
    ['cnpj', '12.345.678/0001-90'],
    ['cnpj', '12.ABC.345/01DE-36'],
    ['cnpj', '00000000000000'],
    ['cnpj', '123'],
  ])('rejeita %s com "%s"', async (inputType, value) => {
    expect(await isValid(inputType, value)).toBe(false)
  })

  it('aceita vazio só em opcionais e em segredos já salvos', async () => {
    expect(await isValid('url', '', { required: false })).toBe(true)
    expect(await isValid('password', '', { hasStoredSecret: true })).toBe(true)
    expect(await isValid('password', '')).toBe(false)
  })
})

describe('mapApiErrors', () => {
  it('localiza o campo pela posição enviada e separa os erros gerais', () => {
    const result = mapApiErrors(
      {
        description: ['Nome inválido.'],
        'parameters.1.value': ['Valor inválido.'],
        parameters: ['O campo X é obrigatório.'],
      },
      ['a', 'b'],
    )

    expect(result.fieldErrors).toEqual([
      { path: 'description', message: 'Nome inválido.' },
      { path: 'values.b', message: 'Valor inválido.' },
    ])
    expect(result.otherMessages).toEqual(['O campo X é obrigatório.'])
  })
})
