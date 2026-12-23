import { CirclePlus, LogOut, Search } from 'lucide-react'
import { useState } from 'react'
import { errorMessage } from '../api/client'
import { Button, IconButton } from '../components/Button'
import { Input } from '../components/Input'
import { Pagination } from '../components/Pagination'
import { Select } from '../components/Select'
import { StateMessage } from '../components/StateMessage'
import { Tooltip } from '../components/Tooltip'
import { useAuth } from '../features/auth/authContext'
import type { Credential } from '../api/types'
import { CredentialCard } from '../features/credentials/CredentialCard'
import { CredentialFormModal } from '../features/credentials/CredentialFormModal'
import { CredentialListSkeleton } from '../features/credentials/CredentialListSkeleton'
import { useCredentials, useSetCredentialActive } from '../hooks/useCredentials'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { useProviders } from '../hooks/useProviders'
import { styled } from '../styles/theme'

const ALL_PROVIDERS = 'all'

const Layout = styled('div', {
  display: 'flex',
  flexDirection: 'column',
  height: '100dvh',
  '@mobile': { height: 'auto', minHeight: '100dvh' },
})

const Header = styled('header', {
  display: 'flex',
  alignItems: 'center',
  gap: '$4 $6',
  padding: '18px $11',
  borderBottom: '1px solid $border',
  backgroundColor: '$surface',

  '& h1': { marginRight: 'auto', fontSize: '$lg', fontWeight: '$bold' },
  '@tablet': { flexWrap: 'wrap', padding: '$4' },
})

const Filters = styled('div', {
  display: 'flex',
  gap: '$4',
  '@tablet': { order: 1, width: '100%' },
  '@mobile': { flexDirection: 'column' },
})

const SearchBox = styled('div', {
  position: 'relative',
  width: 304,
  '& svg': { position: 'absolute', top: 18, left: 16, color: '$textMuted', pointerEvents: 'none' },
  '& input': { paddingLeft: 40 },
  '@tablet': { flex: 1, width: 'auto' },
})

const ProviderFilter = styled('div', {
  width: 248,
  '@tablet': { flex: 1, width: 'auto' },
})

const CreateButton = styled(Button, { '@mobile': { order: 2, width: '100%' } })

const Main = styled('main', {
  flex: 1,
  overflowY: 'auto',
  padding: '$10 $11',
  '@tablet': { padding: '$4' },
  '@mobile': { overflowY: 'visible' },
})

const List = styled('ul', {
  display: 'flex',
  flexDirection: 'column',
  gap: '$6',
  transition: 'opacity 150ms',
  variants: { stale: { true: { opacity: 0.6 } } },
  '@tablet': { gap: '$4' },
})

const Footer = styled('footer', {
  display: 'flex',
  minHeight: 80,
  padding: '$4 $11',
  borderTop: '1px solid $border',
  backgroundColor: '$surface',
  '@tablet': { padding: '$4' },
})

export function CredentialsPage() {
  const { signOut } = useAuth()
  const [search, setSearch] = useState('')
  const [provider, setProvider] = useState(ALL_PROVIDERS)
  const [page, setPage] = useState(1)
  const [form, setForm] = useState<{ credential?: Credential } | null>(null)
  const name = useDebouncedValue(search.trim())

  const providers = useProviders()
  const credentials = useCredentials({ name, provider: provider === ALL_PROVIDERS ? '' : provider, page })
  const setActive = useSetCredentialActive()

  const hasFilters = name !== '' || provider !== ALL_PROVIDERS

  const clearFilters = () => {
    setSearch('')
    setProvider(ALL_PROVIDERS)
    setPage(1)
  }

  const renderContent = () => {
    if (credentials.isLoading) {
      return <CredentialListSkeleton />
    }

    if (credentials.isError) {
      return (
        <StateMessage
          role="alert"
          title="Não foi possível carregar as credenciais"
          description={errorMessage(credentials.error)}
          action={<Button onClick={() => void credentials.refetch()}>Tentar novamente</Button>}
        />
      )
    }

    if (credentials.data.data.length === 0) {
      return hasFilters ? (
        <StateMessage
          title="Nenhuma credencial encontrada"
          description="Nenhum resultado para os filtros aplicados."
          action={<Button onClick={clearFilters}>Limpar filtros</Button>}
        />
      ) : (
        <StateMessage
          title="Nenhuma credencial cadastrada"
          description="Cadastre a primeira credencial de um fornecedor para começar."
          action={<Button onClick={() => setForm({})}>Criar credencial</Button>}
        />
      )
    }

    return (
      <List stale={credentials.isPreviousData} aria-busy={credentials.isFetching}>
        {credentials.data.data.map((credential) => (
          <li key={credential.credential_uuid}>
            <CredentialCard
              credential={credential}
              isUpdating={
                setActive.isLoading && setActive.variables?.credential.credential_uuid === credential.credential_uuid
              }
              onActiveChange={(active) => setActive.mutate({ credential, active })}
              onEdit={() => setForm({ credential })}
            />
          </li>
        ))}
      </List>
    )
  }

  return (
    <Layout>
      <Header>
        <h1>Credenciais</h1>
        <Filters>
          <ProviderFilter>
            <Select
              aria-label="Filtrar por fornecedor"
              value={provider}
              onValueChange={(value) => {
                setProvider(value)
                setPage(1)
              }}
              options={[
                { value: ALL_PROVIDERS, label: 'Todos os fornecedores' },
                ...(providers.data ?? []).map(({ name }) => ({ value: name, label: name })),
              ]}
            />
          </ProviderFilter>
          <SearchBox>
            <Search size={16} aria-hidden />
            <Input
              type="search"
              aria-label="Buscar credencial"
              placeholder="Buscar credencial"
              maxLength={255}
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                setPage(1)
              }}
            />
          </SearchBox>
        </Filters>
        <CreateButton onClick={() => setForm({})}>
          <CirclePlus size={16} aria-hidden />
          Nova credencial
        </CreateButton>
        <Tooltip label="Sair">
          <IconButton aria-label="Sair" onClick={() => void signOut()}>
            <LogOut size={18} aria-hidden />
          </IconButton>
        </Tooltip>
      </Header>
      <Main>{renderContent()}</Main>
      <Footer>
        <Pagination
          currentPage={page}
          lastPage={credentials.data?.meta.last_page ?? page}
          onPageChange={setPage}
        />
      </Footer>
      {form && (
        <CredentialFormModal
          credential={form.credential}
          onClose={() => setForm(null)}
          onCreated={() => setPage(1)}
        />
      )}
    </Layout>
  )
}
