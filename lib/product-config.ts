import type { ProductType, ProductFieldConfig, FieldKey } from './types'

export const PRODUCT_TYPES: ProductType[] = [
  { id: 1, code: 'AROK', name: 'Арок' },
  { id: 2, code: 'LIKER_AROK', name: 'Ликёр арок' },
  { id: 3, code: 'KONYAK', name: 'Коньяк' },
  { id: 4, code: 'TABIIY_VINO', name: 'Табиий вино' },
  { id: 5, code: 'KUVVATLANGAN_VINO', name: 'Кувватланган вино' },
  { id: 6, code: 'SHAMPAN_VINOSI', name: 'Шампан виноси' },
  { id: 7, code: 'SPIRT', name: 'Спирт' },
  { id: 8, code: 'DISTILLYAT', name: 'Дистиллят' },
  { id: 9, code: 'VINOMATERIAL', name: 'Виноматериал' },
  { id: 10, code: 'YARIM_TAYOR', name: 'Ярим тайёр махсулот' },
  { id: 11, code: 'BOSHQALAR', name: 'Бошқалар' },
]

const ALL_FIELDS: FieldKey[] = [
  'openingVolume',
  'openingAbsoluteAlcohol',
  'receivedVolume',
  'receivedAbsoluteAlcohol',
  'consumedVolume',
  'consumedAbsoluteAlcohol',
  'producedVolume',
  'producedAbsoluteAlcohol',
  'soldVolume',
  'soldAbsoluteAlcohol',
  'soldSum',
  'exportVolume',
  'exportAbsoluteAlcohol',
  'exportSum',
  'lossVolume',
  'ownUseVolume',
]

const STANDARD_ALCOHOL_FIELDS: FieldKey[] = [
  'openingVolume',
  'openingAbsoluteAlcohol',
  'receivedVolume',
  'receivedAbsoluteAlcohol',
  'consumedVolume',
  'consumedAbsoluteAlcohol',
  'producedVolume',
  'producedAbsoluteAlcohol',
  'soldVolume',
  'soldAbsoluteAlcohol',
  'soldSum',
  'exportVolume',
  'exportAbsoluteAlcohol',
  'exportSum',
  'lossVolume',
  'ownUseVolume',
]

const VOLUME_ONLY_FIELDS: FieldKey[] = [
  'openingVolume',
  'receivedVolume',
  'consumedVolume',
  'producedVolume',
  'soldVolume',
  'soldSum',
  'exportVolume',
  'exportSum',
  'lossVolume',
  'ownUseVolume',
]

export const PRODUCT_FIELD_CONFIGS: ProductFieldConfig[] = [
  { productTypeId: 1, enabledFields: STANDARD_ALCOHOL_FIELDS },
  { productTypeId: 2, enabledFields: STANDARD_ALCOHOL_FIELDS },
  { productTypeId: 3, enabledFields: STANDARD_ALCOHOL_FIELDS },
  { productTypeId: 4, enabledFields: VOLUME_ONLY_FIELDS },
  { productTypeId: 5, enabledFields: VOLUME_ONLY_FIELDS },
  { productTypeId: 6, enabledFields: VOLUME_ONLY_FIELDS },
  { productTypeId: 7, enabledFields: ALL_FIELDS },
  { productTypeId: 8, enabledFields: VOLUME_ONLY_FIELDS },
  { productTypeId: 9, enabledFields: VOLUME_ONLY_FIELDS },
  { productTypeId: 10, enabledFields: VOLUME_ONLY_FIELDS },
  { productTypeId: 11, enabledFields: VOLUME_ONLY_FIELDS },
]

export function getEnabledFields(productTypeId: number): FieldKey[] {
  const config = PRODUCT_FIELD_CONFIGS.find(c => c.productTypeId === productTypeId)
  return config?.enabledFields ?? []
}

export function isFieldEnabled(productTypeId: number, field: FieldKey): boolean {
  return getEnabledFields(productTypeId).includes(field)
}

export const MONTHS = [
  { value: 1, label: 'Январь' },
  { value: 2, label: 'Февраль' },
  { value: 3, label: 'Март' },
  { value: 4, label: 'Апрель' },
  { value: 5, label: 'Май' },
  { value: 6, label: 'Июнь' },
  { value: 7, label: 'Июль' },
  { value: 8, label: 'Август' },
  { value: 9, label: 'Сентябрь' },
  { value: 10, label: 'Октябрь' },
  { value: 11, label: 'Ноябрь' },
  { value: 12, label: 'Декабрь' },
]
