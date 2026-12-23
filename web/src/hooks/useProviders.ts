import { useQuery } from '@tanstack/react-query'
import { getProviderParameters, listProviders } from '../api/endpoints'

export function useProviders() {
  return useQuery({
    queryKey: ['providers'],
    queryFn: ({ signal }) => listProviders(signal),
    staleTime: 5 * 60 * 1000,
  })
}

export function useProviderParameters(providerUuid: string) {
  return useQuery({
    queryKey: ['provider-parameters', providerUuid],
    queryFn: ({ signal }) => getProviderParameters(providerUuid, signal),
    enabled: Boolean(providerUuid),
  })
}
