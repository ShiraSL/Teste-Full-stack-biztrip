import * as RadixSelect from '@radix-ui/react-select'
import { Check, ChevronDown } from 'lucide-react'
import { styled } from '../styles/theme'

const Trigger = styled(RadixSelect.Trigger, {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '$2',
  width: '100%',
  height: 52,
  padding: '0 $4',
  border: '1px solid $border',
  borderRadius: '$md',
  color: '$text',
  backgroundColor: '$surface',
  textAlign: 'left',
  cursor: 'pointer',

  '&:focus': { outline: '2px solid $colors$primary', outlineOffset: -1 },
  '&[aria-invalid="true"]': { borderColor: '$danger' },
  '&[data-placeholder]': { color: '$placeholder' },
  '&:disabled': { cursor: 'not-allowed', opacity: 0.6 },
  '& > span:first-child': { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  '& svg': { flexShrink: 0 },

  variants: { tall: { true: { height: 60 } } },
})

const Content = styled(RadixSelect.Content, {
  zIndex: '$popover',
  minWidth: 'var(--radix-select-trigger-width)',
  maxHeight: 'var(--radix-select-content-available-height)',
  padding: '$1',
  border: '1px solid $border',
  borderRadius: '$md',
  backgroundColor: '$surface',
  boxShadow: '$popover',
})

const Item = styled(RadixSelect.Item, {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '$3',
  padding: '$3',
  borderRadius: '$sm',
  outline: 'none',
  cursor: 'pointer',

  '&[data-highlighted]': { color: '$primary', backgroundColor: '$primarySoft' },
})

export interface SelectOption {
  value: string
  label: string
}

interface SelectProps {
  value: string
  options: SelectOption[]
  onValueChange: (value: string) => void
  placeholder?: string
  disabled?: boolean
  tall?: boolean
  id?: string
  onBlur?: () => void
  'aria-label'?: string
  'aria-invalid'?: boolean
  'aria-describedby'?: string
}

export function Select({ value, options, onValueChange, placeholder, disabled, ...props }: SelectProps) {
  return (
    <RadixSelect.Root
      value={value}
      // Dentro de um <form>, o Radix emite '' quando as opções mudam; não é uma escolha do usuário.
      onValueChange={(next) => next !== '' && onValueChange(next)}
      disabled={disabled}
    >
      <Trigger {...props}>
        <RadixSelect.Value placeholder={placeholder} />
        <RadixSelect.Icon asChild>
          <ChevronDown size={18} aria-hidden />
        </RadixSelect.Icon>
      </Trigger>
      <RadixSelect.Portal>
        <Content position="popper" sideOffset={4}>
          <RadixSelect.Viewport>
            {options.map((option) => (
              <Item key={option.value} value={option.value}>
                <RadixSelect.ItemText>{option.label}</RadixSelect.ItemText>
                <RadixSelect.ItemIndicator>
                  <Check size={16} aria-hidden />
                </RadixSelect.ItemIndicator>
              </Item>
            ))}
          </RadixSelect.Viewport>
        </Content>
      </RadixSelect.Portal>
    </RadixSelect.Root>
  )
}
