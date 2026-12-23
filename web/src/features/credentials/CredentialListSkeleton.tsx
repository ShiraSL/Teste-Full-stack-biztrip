import { keyframes, styled } from '../../styles/theme'

const pulse = keyframes({ '50%': { opacity: 0.5 } })

const Placeholder = styled('div', {
  height: 96,
  border: '2px solid $border',
  borderRadius: '$md',
  backgroundColor: '$surface',
  animation: `${pulse} 1.5s ease-in-out infinite`,
  '@reducedMotion': { animation: 'none' },
})

const List = styled('div', { display: 'flex', flexDirection: 'column', gap: '$6' })

export function CredentialListSkeleton() {
  return (
    <List role="status" aria-label="Carregando credenciais">
      {Array.from({ length: 5 }, (_, index) => (
        <Placeholder key={index} />
      ))}
    </List>
  )
}
