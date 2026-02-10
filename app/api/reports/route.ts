import { NextResponse } from 'next/server'
import type { AlcoholReport } from '@/lib/types'
import { getReportsStore, generateReportId } from '@/lib/report-store'
import { calculateClosingBalance } from '@/lib/report-calculation'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const year = searchParams.get('year')
  const month = searchParams.get('month')
  const reports = getReportsStore()

  let results = Array.from(reports.values())

  if (year) {
    results = results.filter(r => r.year === Number(year))
  }
  if (month) {
    results = results.filter(r => r.month === Number(month))
  }

  results.sort((a, b) => a.productTypeId - b.productTypeId)

  return NextResponse.json(results)
}

export async function POST(request: Request) {
  const body = await request.json()
  const reports = getReportsStore()

  // Check uniqueness: one report per productType + year + month
  const existing = Array.from(reports.values()).find(
    r =>
      r.productTypeId === body.productTypeId &&
      r.year === body.year &&
      r.month === body.month,
  )

  if (existing) {
    return NextResponse.json(
      { error: 'Отчёт для данного типа продукции за этот период уже существует' },
      { status: 409 },
    )
  }

  // Build report fields from body
  const fields = {
    productTypeId: body.productTypeId,
    year: body.year,
    month: body.month,
    openingVolume: body.openingVolume ?? 0,
    openingAbsoluteAlcohol: body.openingAbsoluteAlcohol ?? 0,
    receivedVolume: body.receivedVolume ?? 0,
    receivedAbsoluteAlcohol: body.receivedAbsoluteAlcohol ?? 0,
    consumedVolume: body.consumedVolume ?? 0,
    consumedAbsoluteAlcohol: body.consumedAbsoluteAlcohol ?? 0,
    producedVolume: body.producedVolume ?? 0,
    producedAbsoluteAlcohol: body.producedAbsoluteAlcohol ?? 0,
    soldVolume: body.soldVolume ?? 0,
    soldAbsoluteAlcohol: body.soldAbsoluteAlcohol ?? 0,
    soldSum: body.soldSum ?? 0,
    exportVolume: body.exportVolume ?? 0,
    exportAbsoluteAlcohol: body.exportAbsoluteAlcohol ?? 0,
    exportSum: body.exportSum ?? 0,
    lossVolume: body.lossVolume ?? 0,
    ownUseVolume: body.ownUseVolume ?? 0,
  }

  // Server-side calculation -- single source of truth
  const closing = calculateClosingBalance(fields)

  const report: AlcoholReport = {
    id: generateReportId(),
    ...fields,
    closingVolume: closing.closingVolume,
    closingAbsoluteAlcohol: closing.closingAbsoluteAlcohol,
  }

  reports.set(report.id, report)

  return NextResponse.json(report, { status: 201 })
}
