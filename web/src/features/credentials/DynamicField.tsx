import type { UseFormRegisterReturn } from 'react-hook-form'
import { Field } from '../../components/Field'
import { Input } from '../../components/Input'
import { PasswordInput } from '../../components/PasswordInput'
import { formatCnpjInput } from './cnpj'
import type { DynamicFormField } from './credentialForm'

interface DynamicFieldProps {
  field: DynamicFormField
  registration: UseFormRegisterReturn
  error?: string
}

export function DynamicField({ field, registration, error }: DynamicFieldProps) {
  const { parameter, hasStoredSecret } = field
  const { title, description, required, input_type: inputType } = parameter
  const hint = hasStoredSecret ? `${description}. O valor salvo não é exibido; deixe em branco para mantê-lo.` : description

  return (
    <Field id={`field-${field.key}`} label={title} required={required} hint={hint} error={error}>
      {(control) => {
        const props = { ...control, ...registration, tall: true, 'aria-required': required }

        if (inputType === 'password') {
          return (
            <PasswordInput
              {...props}
              fieldName={title}
              hasStoredValue={hasStoredSecret}
              autoComplete="new-password"
              placeholder={hasStoredSecret ? '••••••••' : undefined}
            />
          )
        }

        if (inputType === 'cnpj') {
          return (
            <Input
              {...props}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder="00.000.000/0000-00"
              onChange={(event) => {
                formatCnpjInput(event.currentTarget)
                void registration.onChange(event)
              }}
            />
          )
        }

        // type="number" apagaria um valor como "abc" antes da validação, escondendo o erro real.
        return inputType === 'number' ? (
          <Input {...props} type="text" inputMode="decimal" autoComplete="off" />
        ) : (
          <Input {...props} type={inputType} autoComplete="off" />
        )
      }}
    </Field>
  )
}
