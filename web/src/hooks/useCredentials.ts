import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { errorMessage } from '../api/client'
import { createCredential, listCredentials, setCredentialActive, updateCredential } from '../api/endpoints'
import type {
  CreateCredentialPayload,
  Credential,
  CredentialFilters,
  CredentialPage,
  UpdateCredentialPayload,
} from '../api/types'
import { useToast } from '../components/toastContext'

export function useCredentials(filters: CredentialFilters) {
  return useQuery({
    queryKey: ['credentials', filters],
    queryFn: ({ signal }) => listCredentials(filters, signal),
    keepPreviousData: true,
  })
}

export function useSetCredentialActive() {
  const queryClient = useQueryClient()
  const toast = useToast()

  return useMutation({
    mutationFn: ({ credential, active }: { credential: Credential; active: boolean }) =>
      setCredentialActive(credential.credential_uuid, active),
    onSuccess: async (_, { credential, active }) => {
      toast.success(`Credencial "${credential.description}" ${active ? 'ativada' : 'inativada'}.`)
      // Aguarda a lista para o switch só ser liberado já no estado novo.
      await queryClient.invalidateQueries(['credentials'])
    },
    onError: (error) => toast.error(errorMessage(error)),
  })
}

/** Os erros são tratados pelo formulário, que sabe associá-los aos campos. */
export function useCreateCredential() {
  const queryClient = useQueryClient()
  const toast = useToast()

  return useMutation({
    mutationFn: ({ providerUuid, payload }: { providerUuid: string; payload: CreateCredentialPayload }) =>
      createCredential(providerUuid, payload),
    onSuccess: (credential) => {
      toast.success(`Credencial "${credential.description}" criada.`)
      void queryClient.invalidateQueries(['credentials'])
    },
  })
}

/** Os erros são tratados pelo formulário, que sabe associá-los aos campos. */
export function useUpdateCredential() {
  const queryClient = useQueryClient()
  const toast = useToast()

  return useMutation({
    mutationFn: ({ uuid, payload }: { uuid: string; payload: UpdateCredentialPayload }) =>
      updateCredential(uuid, payload),
    onSuccess: (credential) => {
      toast.success(`Credencial "${credential.description}" atualizada.`)
      // Reabrir antes de a lista recarregar não pode trazer (e regravar) os valores antigos.
      queryClient.setQueriesData<CredentialPage>(['credentials'], (page) =>
        page && {
          ...page,
          data: page.data.map((item) => (item.credential_uuid === credential.credential_uuid ? credential : item)),
        },
      )
      void queryClient.invalidateQueries(['credentials'])
    },
  })
}
