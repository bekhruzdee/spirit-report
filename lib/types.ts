export interface ProductType {
  id: number
  code: string
  name: string
}

export interface AlcoholReport {
  id: string
  productTypeId: number
  year: number
  month: number
  openingVolume: number
  openingAbsoluteAlcohol: number
  receivedVolume: number
  receivedAbsoluteAlcohol: number
  consumedVolume: number
  consumedAbsoluteAlcohol: number
  producedVolume: number
  producedAbsoluteAlcohol: number
  soldVolume: number
  soldAbsoluteAlcohol: number
  soldSum: number
  exportVolume: number
  exportAbsoluteAlcohol: number
  exportSum: number
  lossVolume: number
  ownUseVolume: number
  closingVolume: number
  closingAbsoluteAlcohol: number
}

export type FieldKey =
  | 'openingVolume'
  | 'openingAbsoluteAlcohol'
  | 'receivedVolume'
  | 'receivedAbsoluteAlcohol'
  | 'consumedVolume'
  | 'consumedAbsoluteAlcohol'
  | 'producedVolume'
  | 'producedAbsoluteAlcohol'
  | 'soldVolume'
  | 'soldAbsoluteAlcohol'
  | 'soldSum'
  | 'exportVolume'
  | 'exportAbsoluteAlcohol'
  | 'exportSum'
  | 'lossVolume'
  | 'ownUseVolume'

export interface ProductFieldConfig {
  productTypeId: number
  enabledFields: FieldKey[]
}

export type ReportFormData = Omit<AlcoholReport, 'id' | 'closingVolume' | 'closingAbsoluteAlcohol'>
