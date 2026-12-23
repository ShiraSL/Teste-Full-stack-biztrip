import type { ReactNode } from 'react'
import { styled } from '../styles/theme'
import { Badge } from './Badge'

const Root = styled('div', { display: 'flex', flexDirection: 'column', gap: '$2' })

const LabelRow = styled('div', { display: 'flex', gap: '$2' })

const Label = styled('label', {
  color: '$textStrong',
  fontSize: '$xs',
  fontWeight: '$bold',
})

const Hint = styled('p', { color: '$textStrong', fontSize: '$sm' })

const ErrorText = styled('p', { color: '$danger', fontSize: '$sm' })

interface FieldControlProps {
  id: string
  'aria-invalid': boolean
  'aria-describedby': string | undefined
}

interface FieldProps {
  id: string
  label: string
  required?: boolean
  hint?: string
  error?: string
  /** Recebe os atributos que ligam o controle ao rótulo, à ajuda e ao erro. */
  children: (control: FieldControlProps) => ReactNode
}

export function Field({ id, label, required = false, hint, error, children }: FieldProps) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ')

  return (
    <Root>
      <LabelRow>
        <Label htmlFor={id}>{label}</Label>
        {required && <Badge>Obrigatório</Badge>}
      </LabelRow>
      {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': describedBy || undefined })}
      {hint && <Hint id={`${id}-hint`}>{hint}</Hint>}
      {error && (
        <ErrorText id={`${id}-error`} role="alert">
          {error}
        </ErrorText>
      )}
    </Root>
  )
}
