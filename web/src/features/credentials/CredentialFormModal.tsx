import { yupResolver } from '@hookform/resolvers/yup'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { ApiError, errorMessage } from '../../api/client'
import type { Credential } from '../../api/types'
import { Button } from '../../components/Button'
import { Field } from '../../components/Field'
import { Input } from '../../components/Input'
import { Modal } from '../../components/Modal'
import { Select } from '../../components/Select'
import { StateMessage } from '../../components/StateMessage'
import { useToast } from '../../components/toastContext'
import { useCreateCredential, useUpdateCredential } from '../../hooks/useCredentials'
import { useProviderParameters, useProviders } from '../../hooks/useProviders'
import { keyframes, styled } from '../../styles/theme'
import {
  buildDynamicSchema,
  fieldsFromCredential,
  fieldsFromParameters,
  initialValues,
  mapApiErrors,
  toCreateSubmission,
  toUpdateSubmission,
  type CredentialFormValues,
} from './credentialForm'
import { DynamicField } from './DynamicField'
import { serviceTypeDisplay } from './serviceTypes'

const Form = styled('form', { display: 'flex', flex: 1, flexDirection: 'column', minHeight: 0 })

const Body = styled('div', {
  display: 'flex',
  flex: 1,
  flexDirection: 'column',
  gap: '$6',
  padding: '$6',
  overflowY: 'auto',
  '@mobile': { padding: '$4' },
})

const Footer = styled('div', {
  display: 'flex',
  justifyContent: 'flex-end',
  gap: '$4',
  padding: '$6',
  borderTop: '1px solid $background',
  '@mobile': { padding: '$4', '& button': { flex: 1 } },
})

const FormError = styled('p', {
  padding: '$3',
  borderRadius: '$md',
  color: '$danger',
  backgroundColor: '$dangerSoft',
  fontSize: '$sm',
})

const pulse = keyframes({ '50%': { opacity: 0.5 } })

const FieldSkeleton = styled('div', {
  flexShrink: 0,
  height: 60,
  borderRadius: '$md',
  backgroundColor: '$background',
  animation: `${pulse} 1.5s ease-in-out infinite`,
  '@reducedMotion': { animation: 'none' },
})

const SkeletonGroup = styled('div', { display: 'flex', flexDirection: 'column', gap: '$6' })

interface CredentialFormModalProps {
  credential?: Credential
  onClose: () => void
  onCreated?: () => void
}

export function CredentialFormModal({ credential, onClose, onCreated }: CredentialFormModalProps) {
  const toast = useToast()
  const providers = useProviders()
  const createCredential = useCreateCredential()
  const updateCredential = useUpdateCredential()

  const form = useForm<CredentialFormValues>({
    defaultValues: initialValues(credential),
    resolver: (values, context, options) => yupResolver(buildDynamicSchema(fields))(values, context, options),
  })
  const { control, register, handleSubmit, setError, setValue, clearErrors, formState } = form
  const { errors, isDirty, isSubmitting } = formState

  const providerUuid = useWatch({ control, name: 'provider' })
  const providerParameters = useProviderParameters(providerUuid)

  const fields = credential
    ? fieldsFromCredential(credential)
    : fieldsFromParameters(providerParameters.data?.parameters ?? [])

  const serviceTypes = providerParameters.data?.service_types ?? (credential ? [credential.service_type] : [])

  const providerOptions = credential
    ? [{ value: credential.provider.uuid, label: credential.provider.name }]
    : (providers.data ?? []).filter(({ active }) => active).map(({ uuid, name }) => ({ value: uuid, label: name }))

  const changeProvider = (uuid: string) => {
    setValue('provider', uuid, { shouldDirty: true })
    setValue('service_type', '')
    setValue('values', {})
    clearErrors()
  }

  const showApiError = (error: unknown, sentKeys: string[]) => {
    if (error instanceof ApiError && error.status === 401) return

    const { fieldErrors, otherMessages } = mapApiErrors(error instanceof ApiError ? error.errors : {}, sentKeys)

    fieldErrors.forEach(({ path, message }, index) => setError(path, { message }, { shouldFocus: index === 0 }))

    if (otherMessages.length > 0 || fieldErrors.length === 0) {
      setError('root', { message: otherMessages.join(' ') || errorMessage(error) })
    }

    toast.error(errorMessage(error))
  }

  const submit = handleSubmit(async (values) => {
    let sentKeys: string[] = []

    try {
      if (credential) {
        const submission = toUpdateSubmission(values, fields)
        sentKeys = submission.sentKeys
        await updateCredential.mutateAsync({ uuid: credential.credential_uuid, payload: submission.payload })
      } else {
        const submission = toCreateSubmission(values, fields)
        sentKeys = submission.sentKeys
        await createCredential.mutateAsync({ providerUuid: values.provider, payload: submission.payload })
        onCreated?.()
      }

      onClose()
    } catch (error) {
      showApiError(error, sentKeys)
    }
  })

  const renderDynamicFields = () => {
    if (providerParameters.isError) {
      return (
        <StateMessage
          role="alert"
          title="Não foi possível carregar os campos do fornecedor"
          description={errorMessage(providerParameters.error)}
          action={
            <Button type="button" onClick={() => void providerParameters.refetch()}>
              Tentar novamente
            </Button>
          }
        />
      )
    }

    if (providerUuid && providerParameters.isLoading) {
      return (
        <SkeletonGroup role="status" aria-label="Carregando campos do fornecedor">
          <FieldSkeleton />
          <FieldSkeleton />
        </SkeletonGroup>
      )
    }

    return fields.map((field) => (
      <DynamicField
        key={field.key}
        field={field}
        registration={register(`values.${field.key}`)}
        error={errors.values?.[field.key]?.message}
      />
    ))
  }

  return (
    <Modal
      title={credential ? 'Editar credencial' : 'Nova credencial'}
      onClose={() => !isSubmitting && onClose()}
      keepOpenOnOutsideClick={isDirty}
    >
      <Form onSubmit={submit} noValidate>
        <Body>
          {errors.root && <FormError role="alert">{errors.root.message}</FormError>}
          <Field
            id="provider"
            label="Fornecedor"
            required
            error={
              errors.provider?.message ??
              (!credential && providers.isError ? 'Não foi possível carregar os fornecedores.' : undefined)
            }
          >
            {(controlProps) => (
              <Controller
                control={control}
                name="provider"
                render={({ field }) => (
                  <Select
                    {...controlProps}
                    tall
                    value={field.value}
                    options={providerOptions}
                    onValueChange={changeProvider}
                    onBlur={field.onBlur}
                    placeholder={!credential && providers.isLoading ? 'Carregando…' : 'Selecione o fornecedor'}
                    disabled={Boolean(credential) || providers.isLoading}
                  />
                )}
              />
            )}
          </Field>
          {!credential && providers.isError && (
            <Button type="button" variant="secondary" onClick={() => void providers.refetch()}>
              Carregar fornecedores novamente
            </Button>
          )}
          <Field id="description" label="Nome da credencial" required error={errors.description?.message}>
            {(controlProps) => (
              <Input {...controlProps} tall aria-required autoComplete="off" {...register('description')} />
            )}
          </Field>
          <Field id="service_type" label="Tipo de serviço" required error={errors.service_type?.message}>
            {(controlProps) => (
              <Controller
                control={control}
                name="service_type"
                render={({ field }) => (
                  <Select
                    {...controlProps}
                    tall
                    value={field.value}
                    options={serviceTypes.map((type) => ({ value: type, label: serviceTypeDisplay(type).label }))}
                    onValueChange={field.onChange}
                    onBlur={field.onBlur}
                    placeholder="Selecione o tipo de serviço"
                    disabled={serviceTypes.length === 0}
                  />
                )}
              />
            )}
          </Field>
          {renderDynamicFields()}
        </Body>
        <Footer>
          <Button type="button" variant="secondary" disabled={isSubmitting} onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={isSubmitting || (Boolean(providerUuid) && !providerParameters.isSuccess)}>
            {isSubmitting ? 'Salvando…' : credential ? 'Salvar' : 'Adicionar'}
          </Button>
        </Footer>
      </Form>
    </Modal>
  )
}
