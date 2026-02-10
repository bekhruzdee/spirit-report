import type { AlcoholReport } from './types'

declare global {
  // biome-ignore lint: using var for global augmentation
  var _reportsStore: Map<string, AlcoholReport> | undefined
  // biome-ignore lint: using var for global augmentation
  var _reportIdCounter: number | undefined
}

export function getReportsStore(): Map<string, AlcoholReport> {
  if (!globalThis._reportsStore) {
    globalThis._reportsStore = new Map()
  }
  return globalThis._reportsStore
}

export function generateReportId(): string {
  if (!globalThis._reportIdCounter) {
    globalThis._reportIdCounter = 0
  }
  globalThis._reportIdCounter++
  return `report-${globalThis._reportIdCounter}-${Date.now()}`
}
