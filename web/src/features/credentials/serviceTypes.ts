import { BedDouble, BusFront, Car, Plane, Plug, type LucideIcon } from 'lucide-react'

interface ServiceTypeDisplay {
  label: string
  Icon: LucideIcon
}

/** Só apresentação: um tipo novo no banco funciona sem estar aqui, com o ícone genérico. */
const KNOWN_SERVICE_TYPES = new Map<string, ServiceTypeDisplay>([
  ['airway', { label: 'Aéreo', Icon: Plane }],
  ['hotel', { label: 'Hotel', Icon: BedDouble }],
  ['road', { label: 'Rodoviário', Icon: BusFront }],
  ['car', { label: 'Locação de veículos', Icon: Car }],
  ['rental', { label: 'Locação de veículos', Icon: Car }],
])

export function serviceTypeDisplay(serviceType: string): ServiceTypeDisplay {
  return KNOWN_SERVICE_TYPES.get(serviceType) ?? { label: serviceType, Icon: Plug }
}
