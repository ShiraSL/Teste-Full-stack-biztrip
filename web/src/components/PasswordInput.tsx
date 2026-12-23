import { Eye, EyeOff } from 'lucide-react'
import { forwardRef, useState, type ComponentPropsWithoutRef } from 'react'
import { styled } from '../styles/theme'
import { IconButton } from './Button'
import { Input } from './Input'

const Root = styled('div', {
  position: 'relative',
  '& input': { paddingRight: 56 },
  '& button': { position: 'absolute', top: '50%', right: 8, transform: 'translateY(-50%)' },
})

interface PasswordInputProps extends Omit<ComponentPropsWithoutRef<typeof Input>, 'type'> {
  /** Nome do campo, usado no rótulo do botão de mostrar e ocultar. */
  fieldName: string
  /** O valor salvo nunca chega ao navegador: o botão só aparece quando há texto digitado para revelar. */
  hasStoredValue?: boolean
}

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(function PasswordInput(
  { fieldName, hasStoredValue = false, onChange, ...props },
  ref,
) {
  const [visible, setVisible] = useState(false)
  const [typed, setTyped] = useState(false)
  const canReveal = typed || !hasStoredValue

  return (
    <Root>
      <Input
        {...props}
        ref={ref}
        type={visible && canReveal ? 'text' : 'password'}
        onChange={(event) => {
          setTyped(event.target.value !== '')
          onChange?.(event)
        }}
      />
      {canReveal && (
        <IconButton
          type="button"
          aria-label={`${visible ? 'Ocultar' : 'Mostrar'} ${fieldName}`}
          onClick={() => setVisible((current) => !current)}
        >
          {visible ? <EyeOff size={18} aria-hidden /> : <Eye size={18} aria-hidden />}
        </IconButton>
      )}
    </Root>
  )
})
