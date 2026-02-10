'use client'

import { useEffect, useRef, useState } from 'react'
import type { AlcoholReport, FieldKey } from '@/lib/types'
import { PRODUCT_TYPES, isFieldEnabled } from '@/lib/product-config'
import { cn } from '@/lib/utils'
import { Pencil, Trash2, FileSpreadsheet } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface ReportTableProps {
  reports: AlcoholReport[]
  onEdit: (report: AlcoholReport) => void
  onDelete: (report: AlcoholReport) => void
  isLoading?: boolean
  highlightId?: string | null
}

function getProductName(productTypeId: number): string {
  return PRODUCT_TYPES.find(p => p.id === productTypeId)?.name ?? 'Неизвестно'
}

function formatNumber(value: number | undefined | null): string {
  if (value === undefined || value === null || value === 0) return ''
  return value.toLocaleString('ru-RU', { maximumFractionDigits: 2 })
}

/* ── Skeleton shimmer rows ────────────────────────────────── */
function SkeletonRow({ index }: { index: number }) {
  return (
    <tr
      className={cn(
        index % 2 === 0
          ? 'bg-[hsl(var(--report-row-even))]'
          : 'bg-[hsl(var(--report-row-odd))]',
      )}
    >
      {Array.from({ length: 19 }).map((_, i) => (
        <td
          key={i}
          className="border border-[hsl(var(--report-border))] px-2 py-2"
        >
          <div className="mx-auto h-3.5 w-full max-w-[60px] rounded animate-shimmer" />
        </td>
      ))}
    </tr>
  )
}

function SkeletonTable() {
  return (
    <div className="report-table-wrapper overflow-x-auto rounded-lg border border-border bg-card shadow-sm">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="bg-[hsl(var(--report-header))]">
            {Array.from({ length: 19 }).map((_, i) => (
              <th
                key={i}
                className="border border-[hsl(var(--report-header))]/50 px-2 py-3"
              >
                <div className="mx-auto h-3 w-full max-w-[70px] rounded animate-shimmer" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 5 }).map((_, i) => (
            <SkeletonRow key={i} index={i} />
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* ── Empty state ──────────────────────────────────────────── */
function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-card px-6 py-16 animate-fade-in">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-accent">
        <FileSpreadsheet className="h-8 w-8 text-accent-foreground" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-foreground">
        Маълумот топилмади
      </h3>
      <p className="mt-1.5 max-w-sm text-center text-sm text-muted-foreground leading-relaxed">
        Хали хисобот кушилмаган. Юкоридаги &laquo;Хисобот кушиш&raquo; тугмасини босинг.
      </p>
    </div>
  )
}

/* ── Cell for data values ─────────────────────────────────── */
function CellValue({
  report,
  field,
  isHighlighted,
}: {
  report: AlcoholReport
  field: FieldKey | 'closingVolume' | 'closingAbsoluteAlcohol'
  isHighlighted?: boolean
}) {
  const enabled =
    field === 'closingVolume' || field === 'closingAbsoluteAlcohol'
      ? true
      : isFieldEnabled(report.productTypeId, field)

  if (!enabled) {
    return (
      <td className="border border-[hsl(var(--report-border))] bg-muted/50 px-2 py-2 text-center text-xs">
        <span className="text-muted-foreground/30">&mdash;</span>
      </td>
    )
  }

  const value = report[field]
  return (
    <td
      className={cn(
        'border border-[hsl(var(--report-border))] px-2 py-2 text-right text-xs tabular-nums transition-colors duration-200',
        isHighlighted && 'animate-highlight-success',
      )}
    >
      {formatNumber(value)}
    </td>
  )
}

/* ── Shared header classes ────────────────────────────────── */
const thBase =
  'border border-[hsl(var(--report-header))]/40 px-2 py-2.5 text-center text-[11px] font-semibold uppercase tracking-wide bg-[hsl(var(--report-header))] text-[hsl(var(--report-header-text))]'
const thSub =
  'border border-[hsl(var(--report-header))]/40 px-2 py-2 text-center text-[11px] font-medium bg-[hsl(var(--report-header))] text-[hsl(var(--report-header-text))]'

/* ── Main Table ───────────────────────────────────────────── */
export function ReportTable({
  reports,
  onEdit,
  onDelete,
  isLoading,
  highlightId,
}: ReportTableProps) {
  const [renderedReports, setRenderedReports] = useState<AlcoholReport[]>([])
  const prevCountRef = useRef(reports.length)

  useEffect(() => {
    setRenderedReports(reports)
    prevCountRef.current = reports.length
  }, [reports])

  if (isLoading) return <SkeletonTable />
  if (reports.length === 0) return <EmptyState />

  return (
    <div className="animate-fade-in rounded-lg border border-border bg-card shadow-sm">
      {/* Scroll hint gradient */}
      <div className="report-table-wrapper overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            {/* Row 1: Top-level group headers */}
            <tr>
              <th rowSpan={3} className={cn(thBase, 'w-10 normal-case')}>
                {'T/p'}
              </th>
              <th rowSpan={3} className={cn(thBase, 'min-w-[140px] text-left normal-case')}>
                Махсулот тури
              </th>
              <th colSpan={2} className={thBase}>
                Йил бошига колдик
              </th>
              <th rowSpan={3} className={cn(thBase, 'whitespace-nowrap')}>
                Кабул килинган
              </th>
              <th rowSpan={3} className={cn(thBase, 'max-w-[80px]')}>
                Ишлаб чикаришга сарфланган
              </th>
              <th colSpan={2} className={thBase}>
                Ишлаб чикариш
              </th>
              <th colSpan={6} className={thBase}>
                Реализация
              </th>
              <th rowSpan={3} className={cn(thBase, 'max-w-[70px]')}>
                Йукотишлар
              </th>
              <th rowSpan={3} className={cn(thBase, 'max-w-[80px]')}>
                Уз эхтиёжи учун
              </th>
              <th colSpan={2} className={thBase}>
                Ой охирига колдик
              </th>
              <th rowSpan={3} className={cn(thBase, 'w-24 normal-case')}>
                Амаллар
              </th>
            </tr>

            {/* Row 2: Sub-group headers */}
            <tr>
              <th rowSpan={2} className={cn(thSub, 'whitespace-nowrap')}>
                Хажми
              </th>
              <th rowSpan={2} className={cn(thSub, 'max-w-[70px]')}>
                шундан, абсолют спирт
              </th>
              <th rowSpan={2} className={cn(thSub, 'whitespace-nowrap')}>
                Хажми
              </th>
              <th rowSpan={2} className={cn(thSub, 'max-w-[70px]')}>
                шундан, абсолют спирт
              </th>
              <th rowSpan={2} className={cn(thSub, 'whitespace-nowrap')}>
                Хажми
              </th>
              <th rowSpan={2} className={cn(thSub, 'max-w-[70px]')}>
                шундан, абсолют спирт
              </th>
              <th rowSpan={2} className={cn(thSub, 'whitespace-nowrap')}>
                суммаси
              </th>
              <th colSpan={3} className={thSub}>
                шундан, экспорта
              </th>
              <th rowSpan={2} className={cn(thSub, 'whitespace-nowrap')}>
                Хажми
              </th>
              <th rowSpan={2} className={cn(thSub, 'max-w-[70px]')}>
                шундан, абсолют спирт
              </th>
            </tr>

            {/* Row 3: Export sub-columns */}
            <tr>
              <th className={cn(thSub, 'whitespace-nowrap')}>Хажми</th>
              <th className={cn(thSub, 'max-w-[70px]')}>абсолют спирт</th>
              <th className={cn(thSub, 'whitespace-nowrap')}>суммаси</th>
            </tr>
          </thead>

          <tbody>
            {/* Summary row */}
            <tr className="bg-[hsl(var(--report-summary))]">
              <td className="border border-[hsl(var(--report-border))] bg-[hsl(var(--report-summary))] px-2 py-2.5 text-center text-xs" />
              <td className="border border-[hsl(var(--report-border))] bg-[hsl(var(--report-summary))] px-2 py-2.5 text-xs font-bold text-foreground">
                Жами
              </td>
              <SummaryCell reports={renderedReports} field="openingVolume" />
              <SummaryCell reports={renderedReports} field="openingAbsoluteAlcohol" />
              <SummaryCell reports={renderedReports} field="receivedVolume" />
              <SummaryCell reports={renderedReports} field="consumedVolume" />
              <SummaryCell reports={renderedReports} field="producedVolume" />
              <SummaryCell reports={renderedReports} field="producedAbsoluteAlcohol" />
              <SummaryCell reports={renderedReports} field="soldVolume" />
              <SummaryCell reports={renderedReports} field="soldAbsoluteAlcohol" />
              <SummaryCell reports={renderedReports} field="soldSum" />
              <SummaryCell reports={renderedReports} field="exportVolume" />
              <SummaryCell reports={renderedReports} field="exportAbsoluteAlcohol" />
              <SummaryCell reports={renderedReports} field="exportSum" />
              <SummaryCell reports={renderedReports} field="lossVolume" />
              <SummaryCell reports={renderedReports} field="ownUseVolume" />
              <SummaryCell reports={renderedReports} field="closingVolume" />
              <SummaryCell reports={renderedReports} field="closingAbsoluteAlcohol" />
              <td className="border border-[hsl(var(--report-border))] bg-[hsl(var(--report-summary))] px-2 py-2.5 text-center text-xs" />
            </tr>

            {/* Data rows */}
            {renderedReports.map((report, idx) => {
              const isHighlighted = highlightId === report.id
              return (
                <tr
                  key={report.id}
                  className={cn(
                    'group transition-colors duration-150',
                    idx % 2 === 0
                      ? 'bg-[hsl(var(--report-row-even))]'
                      : 'bg-[hsl(var(--report-row-odd))]',
                    'hover:bg-[hsl(var(--report-hover))]',
                    isHighlighted && 'animate-highlight-success',
                  )}
                  style={{ animationDelay: `${idx * 30}ms` }}
                >
                  <td
                    className={cn(
                      'border border-[hsl(var(--report-border))] px-2 py-2 text-center text-xs font-semibold text-muted-foreground',
                      idx % 2 === 0
                        ? 'bg-[hsl(var(--report-row-even))]'
                        : 'bg-[hsl(var(--report-row-odd))]',
                      'group-hover:bg-[hsl(var(--report-hover))]',
                    )}
                  >
                    {idx + 1}
                  </td>
                  <td
                    className={cn(
                      'border border-[hsl(var(--report-border))] px-3 py-2 text-xs font-medium text-foreground whitespace-nowrap',
                      idx % 2 === 0
                        ? 'bg-[hsl(var(--report-row-even))]'
                        : 'bg-[hsl(var(--report-row-odd))]',
                      'group-hover:bg-[hsl(var(--report-hover))]',
                    )}
                  >
                    {getProductName(report.productTypeId)}
                  </td>
                  <CellValue report={report} field="openingVolume" isHighlighted={isHighlighted} />
                  <CellValue report={report} field="openingAbsoluteAlcohol" isHighlighted={isHighlighted} />
                  <CellValue report={report} field="receivedVolume" isHighlighted={isHighlighted} />
                  <CellValue report={report} field="consumedVolume" isHighlighted={isHighlighted} />
                  <CellValue report={report} field="producedVolume" isHighlighted={isHighlighted} />
                  <CellValue report={report} field="producedAbsoluteAlcohol" isHighlighted={isHighlighted} />
                  <CellValue report={report} field="soldVolume" isHighlighted={isHighlighted} />
                  <CellValue report={report} field="soldAbsoluteAlcohol" isHighlighted={isHighlighted} />
                  <CellValue report={report} field="soldSum" isHighlighted={isHighlighted} />
                  <CellValue report={report} field="exportVolume" isHighlighted={isHighlighted} />
                  <CellValue report={report} field="exportAbsoluteAlcohol" isHighlighted={isHighlighted} />
                  <CellValue report={report} field="exportSum" isHighlighted={isHighlighted} />
                  <CellValue report={report} field="lossVolume" isHighlighted={isHighlighted} />
                  <CellValue report={report} field="ownUseVolume" isHighlighted={isHighlighted} />
                  <CellValue report={report} field="closingVolume" isHighlighted={isHighlighted} />
                  <CellValue report={report} field="closingAbsoluteAlcohol" isHighlighted={isHighlighted} />
                  <td className="border border-[hsl(var(--report-border))] px-2 py-2">
                    <div className="flex items-center justify-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 rounded-md bg-transparent text-muted-foreground opacity-70 transition-all duration-150 hover:text-primary hover:bg-accent hover:opacity-100 group-hover:opacity-100"
                        onClick={() => onEdit(report)}
                        aria-label="Редактировать"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 rounded-md bg-transparent text-muted-foreground opacity-70 transition-all duration-150 hover:text-destructive hover:bg-destructive/10 hover:opacity-100 group-hover:opacity-100"
                        onClick={() => onDelete(report)}
                        aria-label="Удалить"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

/* ── Summary Cell ─────────────────────────────────────────── */
function SummaryCell({
  reports,
  field,
}: {
  reports: AlcoholReport[]
  field: keyof AlcoholReport
}) {
  const total = reports.reduce((sum, r) => {
    const val = r[field]
    return sum + (typeof val === 'number' ? val : 0)
  }, 0)

  return (
    <td className="border border-[hsl(var(--report-border))] bg-[hsl(var(--report-summary))] px-2 py-2.5 text-right text-xs font-bold tabular-nums text-foreground">
      {formatNumber(total)}
    </td>
  )
}
