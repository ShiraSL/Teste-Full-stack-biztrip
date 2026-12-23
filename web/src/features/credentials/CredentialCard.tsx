import { Pencil } from 'lucide-react'
import type { Credential } from '../../api/types'
import { IconButton } from '../../components/Button'
import { Switch } from '../../components/Switch'
import { Tooltip } from '../../components/Tooltip'
import { keyframes, styled } from '../../styles/theme'
import { serviceTypeDisplay } from './serviceTypes'

const fadeIn = keyframes({ from: { opacity: 0 }, to: { opacity: 1 } })

const Card = styled('article', {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr)) auto',
  alignItems: 'center',
  gap: '$4',
  minHeight: 96,
  padding: '$4 $5',
  border: '2px solid $primary',
  borderRadius: '$md',
  backgroundColor: '$surface',
  transition: 'border-color 300ms ease',

  '@reducedMotion': { transition: 'none' },
  '@mobile': { gridTemplateColumns: 'minmax(0, 1fr)', gap: '$3' },

  variants: {
    active: { false: { borderColor: '$border' } },
  },
})

const Column = styled('div', {
  alignSelf: 'start',
  minWidth: 0,

  '& dt': { marginBottom: '$1', color: '$textMuted', fontSize: '$xs', fontWeight: '$medium' },
  '& dd': { fontWeight: '$semibold', overflowWrap: 'anywhere' },
  '& svg': { display: 'block', color: '$textMuted' },
})

const Details = styled('dl', { display: 'contents' })

const Actions = styled('div', { display: 'flex', alignItems: 'center', gap: '$5' })

const Status = styled('span', {
  minWidth: 44,
  color: '$textStrong',
  fontSize: '$xs',
  fontWeight: '$bold',
  animation: `${fadeIn} 300ms ease`,
  '@reducedMotion': { animation: 'none' },
})

const IconHolder = styled('span', {
  display: 'inline-block',
  borderRadius: '$sm',
  '&:focus-visible': { outline: '2px solid $colors$primary' },
})

const SwitchGroup = styled('div', { display: 'flex', alignItems: 'center', gap: '$2' })

interface CredentialCardProps {
  credential: Credential
  isUpdating?: boolean
  onActiveChange: (active: boolean) => void
  onEdit: () => void
}

export function CredentialCard({ credential, isUpdating = false, onActiveChange, onEdit }: CredentialCardProps) {
  const { description, provider, active } = credential
  const { label, Icon } = serviceTypeDisplay(credential.service_type)

  return (
    <Card active={active} aria-label={description}>
      <Details>
        <Column>
          <dt>Nome</dt>
          <dd>{description}</dd>
        </Column>
        <Column>
          <dt>Fornecedor</dt>
          <dd>{provider.name}</dd>
        </Column>
        <Column>
          <dt>Serviço</dt>
          <dd>
            <Tooltip label={label}>
              <IconHolder role="img" aria-label={label} tabIndex={0}>
                <Icon size={20} strokeWidth={1.5} aria-hidden />
              </IconHolder>
            </Tooltip>
          </dd>
        </Column>
      </Details>
      <Actions>
        <IconButton aria-label={`Editar ${description}`} onClick={onEdit}>
          <Pencil size={18} strokeWidth={1.5} aria-hidden />
        </IconButton>
        <SwitchGroup>
          <Switch
            checked={active}
            disabled={isUpdating}
            onCheckedChange={onActiveChange}
            aria-label={`Credencial ${description} ativa`}
          />
          {/* A key recria o texto para o fade rodar a cada troca. */}
          <Status key={String(active)} aria-hidden>
            {active ? 'Ativo' : 'Inativo'}
          </Status>
        </SwitchGroup>
      </Actions>
    </Card>
  )
}
