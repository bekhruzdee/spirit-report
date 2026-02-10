import { NextResponse } from 'next/server'
import { calculateClosingBalance } from '@/lib/report-calculation'

/**
 * POST /api/reports/calculate
 *
 * Stateless calculation endpoint -- accepts form data,
 * returns computed closing balances. No database access.
 *
 * This exists for strict frontend-backend consistency:
 * the frontend can call this to verify its local calculation
 * or use it instead of the shared TypeScript utility.
 */
export async function POST(request: Request) {
  const body = await request.json()

  const { productTypeId } = body

  if (!productTypeId || typeof productTypeId !== 'number') {
    return NextResponse.json(
      { error: 'productTypeId is required and must be a number' },
      { status: 400 },
    )
  }

  const result = calculateClosingBalance({
    productTypeId,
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
    exportVolume: body.exportVolume ?? 0,
    exportAbsoluteAlcohol: body.exportAbsoluteAlcohol ?? 0,
    lossVolume: body.lossVolume ?? 0,
    ownUseVolume: body.ownUseVolume ?? 0,
  })

  return NextResponse.json(result)
}
