import { NextResponse } from 'next/server'
import type { AlcoholReport } from '@/lib/types'
import { getReportsStore } from '@/lib/report-store'
import { calculateClosingBalance } from '@/lib/report-calculation'

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const reports = getReportsStore()
  const existing = reports.get(id)

  if (!existing) {
    return NextResponse.json({ error: 'Отчёт не найден' }, { status: 404 })
  }

  const body = await request.json()

  // Check uniqueness if productType/year/month changed
  if (
    body.productTypeId !== existing.productTypeId ||
    body.year !== existing.year ||
    body.month !== existing.month
  ) {
    const duplicate = Array.from(reports.values()).find(
      r =>
        r.id !== id &&
        r.productTypeId === body.productTypeId &&
        r.year === body.year &&
        r.month === body.month,
    )
    if (duplicate) {
      return NextResponse.json(
        { error: 'Отчёт для данного типа продукции за этот период уже существует' },
        { status: 409 },
      )
    }
  }

  // Merge incoming fields with existing
  const merged = { ...existing, ...body, id }

  // Recompute closing balance server-side (authoritative)
  const closing = calculateClosingBalance(merged)

  const updated: AlcoholReport = {
    ...merged,
    closingVolume: closing.closingVolume,
    closingAbsoluteAlcohol: closing.closingAbsoluteAlcohol,
  }

  reports.set(id, updated)

  return NextResponse.json(updated)
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const reports = getReportsStore()

  if (!reports.has(id)) {
    return NextResponse.json({ error: 'Отчёт не найден' }, { status: 404 })
  }

  reports.delete(id)

  return NextResponse.json({ success: true })
}
