import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { formatCnpj, formatCnpjInput } from './cnpj'

describe('formatCnpj', () => {
  it.each([
    ['', ''],
    ['12', '12'],
    ['123', '12.3'],
    ['123456', '12.345.6'],
    ['123456780', '12.345.678/0'],
    ['1234567800019', '12.345.678/0001-9'],
    ['12345678000195', '12.345.678/0001-95'],
    ['12.345.678/0001-95', '12.345.678/0001-95'],
    ['12abc34501de35', '12.ABC.345/01DE-35'],
    ['12345678000195999', '12.345.678/0001-95'],
    ['123456780001ab', '12.345.678/0001'],
  ])('formata "%s" como "%s"', (typed, expected) => {
    expect(formatCnpj(typed)).toBe(expected)
  })
})

describe('formatCnpjInput', () => {
  it('formata ao digitar e mantém o cursor ao corrigir no meio', async () => {
    const actor = userEvent.setup()
    render(<input aria-label="CNPJ" onChange={(event) => formatCnpjInput(event.currentTarget)} />)
    const input = screen.getByLabelText<HTMLInputElement>('CNPJ')

    await actor.type(input, '12345678000195')
    expect(input).toHaveValue('12.345.678/0001-95')

    input.setSelectionRange(5, 5)
    await actor.keyboard('{Backspace}')
    expect(input).toHaveValue('12.356.780/0019-5')
    expect(input.selectionStart).toBe(4)

    await actor.keyboard('4')
    expect(input).toHaveValue('12.345.678/0001-95')
    expect(input.selectionStart).toBe(5)
  })
})
