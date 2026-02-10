/**
 * AlcoholReportCalculationService
 *
 * Pure calculation utility -- single source of truth for month-end
 * closing balance formulas. Shared by both backend API routes and
 * frontend form components.
 *
 * Design decisions:
 * - Zero database access -- accepts plain numeric input, returns numbers
 * - Product-type-aware: consumed values only apply to raw materials
 * - Every function is deterministic and side-effect-free
 */

// ── Raw-material product type codes ─────────────────────────
// consumed_volume and consumed_abs apply ONLY to these types
const RAW_MATERIAL_CODES = new Set([
  'SPIRT',         // Спирт
  'DISTILLYAT',    // Дистиллят
  'VINOMATERIAL',  // Виноматериал
  'YARIM_TAYOR',   // Ярим тайёр махсулот (Semi-finished)
])

// Map product type IDs to codes for quick lookup
const PRODUCT_ID_TO_CODE: Record<number, string> = {
  1: 'AROK',
  2: 'LIKER_AROK',
  3: 'KONYAK',
  4: 'TABIIY_VINO',
  5: 'KUVVATLANGAN_VINO',
  6: 'SHAMPAN_VINOSI',
  7: 'SPIRT',
  8: 'DISTILLYAT',
  9: 'VINOMATERIAL',
  10: 'YARIM_TAYOR',
  11: 'BOSHQALAR',
}

/**
 * Check whether a product type is a raw material
 * (i.e. consumed fields should be included in the formula).
 */
export function isRawMaterial(productTypeId: number): boolean {
  const code = PRODUCT_ID_TO_CODE[productTypeId]
  return code !== undefined && RAW_MATERIAL_CODES.has(code)
}

// ── Input shape for calculations ────────────────────────────

export interface VolumeCalculationInput {
  openingVolume: number
  receivedVolume: number
  producedVolume: number
  consumedVolume: number
  soldVolume: number
  exportVolume: number
  lossVolume: number
  ownUseVolume: number
}

export interface AbsoluteAlcoholCalculationInput {
  openingAbsoluteAlcohol: number
  receivedAbsoluteAlcohol: number
  producedAbsoluteAlcohol: number
  consumedAbsoluteAlcohol: number
  soldAbsoluteAlcohol: number
  exportAbsoluteAlcohol: number
}

// ── Pure calculation functions ───────────────────────────────

/**
 * Closing Volume =
 *   opening + received + produced
 *   - sold - export - loss - ownUse
 *   - consumed (only for raw materials)
 */
export function calculateClosingVolume(
  data: VolumeCalculationInput,
  productTypeId: number,
): number {
  const consumed = isRawMaterial(productTypeId) ? data.consumedVolume : 0

  return (
    data.openingVolume +
    data.receivedVolume +
    data.producedVolume -
    consumed -
    data.soldVolume -
    data.exportVolume -
    data.lossVolume -
    data.ownUseVolume
  )
}

/**
 * Closing Absolute Alcohol =
 *   opening_abs + received_abs + produced_abs
 *   - sold_abs - export_abs
 *   - consumed_abs (only for raw materials)
 */
export function calculateClosingAbsoluteAlcohol(
  data: AbsoluteAlcoholCalculationInput,
  productTypeId: number,
): number {
  const consumed = isRawMaterial(productTypeId) ? data.consumedAbsoluteAlcohol : 0

  return (
    data.openingAbsoluteAlcohol +
    data.receivedAbsoluteAlcohol +
    data.producedAbsoluteAlcohol -
    consumed -
    data.soldAbsoluteAlcohol -
    data.exportAbsoluteAlcohol
  )
}

// ── Convenience: compute both at once ───────────────────────

export interface FullCalculationInput
  extends VolumeCalculationInput,
    AbsoluteAlcoholCalculationInput {
  productTypeId: number
}

export interface ClosingBalanceResult {
  closingVolume: number
  closingAbsoluteAlcohol: number
}

/**
 * Single call to compute the complete closing balance for a report row.
 */
export function calculateClosingBalance(
  data: FullCalculationInput,
): ClosingBalanceResult {
  return {
    closingVolume: calculateClosingVolume(data, data.productTypeId),
    closingAbsoluteAlcohol: calculateClosingAbsoluteAlcohol(data, data.productTypeId),
  }
}
