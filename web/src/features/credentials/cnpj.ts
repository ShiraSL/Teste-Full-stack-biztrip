const FORMAT = /^[A-Z0-9]{2}\.?[A-Z0-9]{3}\.?[A-Z0-9]{3}\/?[A-Z0-9]{4}-?[0-9]{2}$/

/** Módulo 11 com pesos de 2 a 9, da direita para a esquerda. Letras valem o código ASCII menos 48. */
function checkDigit(characters: string): number {
  const sum = [...characters]
    .reverse()
    .reduce((total, character, index) => total + (character.charCodeAt(0) - 48) * ((index % 8) + 2), 0)
  const remainder = sum % 11

  return remainder < 2 ? 0 : 11 - remainder
}

/** Aceita o CNPJ numérico e o alfanumérico, com ou sem pontuação. Mesma regra de `App\Support\Cnpj` na API. */
export function isCnpj(value: string): boolean {
  const upper = value.toUpperCase()

  if (!FORMAT.test(upper)) {
    return false
  }

  const cnpj = upper.replace(/[./-]/g, '')

  // Sequências como 00000000000000 passam no cálculo, mas não são CNPJs.
  if (new Set(cnpj).size === 1) {
    return false
  }

  const base = cnpj.slice(0, 12)
  const firstDigit = checkDigit(base)

  return cnpj === `${base}${firstDigit}${checkDigit(`${base}${firstDigit}`)}`
}

/** Aplica a pontuação ao que já foi digitado: `12345` vira `12.345`. Os dois últimos caracteres são só números. */
export function formatCnpj(value: string): string {
  const characters = value.toUpperCase().replace(/[^A-Z0-9]/g, '')
  const base = characters.slice(0, 12)
  const digits = characters.slice(12).replace(/\D/g, '').slice(0, 2)

  return `${base}${digits}`.replace(
    /^(.{2})(.{1,3})(.{1,3})?(.{1,4})?(.{1,2})?$/,
    (_, first: string, ...rest: (string | undefined)[]) =>
      first + ['.', '.', '/', '-'].map((separator, index) => (rest[index] ? separator + rest[index] : '')).join(''),
  )
}

/** Formata o campo durante a digitação, mantendo o cursor depois do mesmo caractere. */
export function formatCnpjInput(input: HTMLInputElement): void {
  const caret = input.selectionStart ?? input.value.length
  const typedBeforeCaret = formatCnpj(input.value.slice(0, caret)).replace(/[./-]/g, '').length
  const formatted = formatCnpj(input.value)

  let position = 0

  for (let count = 0; count < typedBeforeCaret && position < formatted.length; position++) {
    if (/[A-Z0-9]/.test(formatted[position])) {
      count++
    }
  }

  input.value = formatted
  input.setSelectionRange(position, position)
}
