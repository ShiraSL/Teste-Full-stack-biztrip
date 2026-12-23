const FORMAT = /^\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}$/

/** Módulo 11 com pesos de 2 a 9, da direita para a esquerda. */
function checkDigit(digits: string): number {
  const sum = [...digits]
    .reverse()
    .reduce((total, digit, index) => total + Number(digit) * ((index % 8) + 2), 0)
  const remainder = sum % 11

  return remainder < 2 ? 0 : 11 - remainder
}

/** Aceita o CNPJ numérico, com ou sem pontuação. Mesma regra de `App\Support\Cnpj` na API. */
export function isCnpj(value: string): boolean {
  if (!FORMAT.test(value)) {
    return false
  }

  const cnpj = value.replace(/\D/g, '')

  // Sequências como 00000000000000 passam no cálculo, mas não são CNPJs.
  if (new Set(cnpj).size === 1) {
    return false
  }

  const base = cnpj.slice(0, 12)
  const firstDigit = checkDigit(base)

  return cnpj === `${base}${firstDigit}${checkDigit(`${base}${firstDigit}`)}`
}

/** Aplica a pontuação ao que já foi digitado: `12345` vira `12.345`. Ignora o que não for número. */
export function formatCnpj(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 14)

  return digits.replace(
    /^(.{2})(.{1,3})(.{1,3})?(.{1,4})?(.{1,2})?$/,
    (_, first: string, ...rest: (string | undefined)[]) =>
      first + ['.', '.', '/', '-'].map((separator, index) => (rest[index] ? separator + rest[index] : '')).join(''),
  )
}

/** Formata o campo durante a digitação, mantendo o cursor depois do mesmo número. */
export function formatCnpjInput(input: HTMLInputElement): void {
  const caret = input.selectionStart ?? input.value.length
  const typedBeforeCaret = input.value.slice(0, caret).replace(/\D/g, '').length
  const formatted = formatCnpj(input.value)

  let position = 0

  for (let count = 0; count < typedBeforeCaret && position < formatted.length; position++) {
    if (/\d/.test(formatted[position])) {
      count++
    }
  }

  input.value = formatted
  input.setSelectionRange(position, position)
}
