import type { ReactNode } from 'react'
import { styled } from '../styles/theme'

const Root = styled('div', {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '$3',
  padding: '$11 $4',
  textAlign: 'center',

  '& h2': { fontSize: '$md', fontWeight: '$semibold' },
  '& p': { maxWidth: 440, color: '$textStrong', fontSize: '$sm' },
})

interface StateMessageProps {
  title: string
  description: string
  action?: ReactNode
  role?: 'alert' | 'status'
}

/** Usado nos estados vazio e de erro. */
export function StateMessage({ title, description, action, role = 'status' }: StateMessageProps) {
  return (
    <Root role={role}>
      <h2>{title}</h2>
      <p>{description}</p>
      {action}
    </Root>
  )
}
