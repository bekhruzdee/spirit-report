'use client'

import { MONTHS } from '@/lib/product-config'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Plus, RotateCcw, Filter } from 'lucide-react'

interface ReportFiltersProps {
  year: number | undefined
  month: number | undefined
  onYearChange: (year: number | undefined) => void
  onMonthChange: (month: number | undefined) => void
  onAdd: () => void
  totalCount?: number
}

const YEARS = Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - 5 + i)

export function ReportFilters({
  year,
  month,
  onYearChange,
  onMonthChange,
  onAdd,
  totalCount,
}: ReportFiltersProps) {
  const hasFilters = year !== undefined || month !== undefined

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-card p-4 shadow-sm">
      <div className="flex items-center gap-2 text-muted-foreground">
        <Filter className="h-4 w-4" />
        <span className="text-sm font-semibold text-foreground">Филтр:</span>
      </div>

      <div className="flex items-center gap-2">
        <Select
          value={year ? String(year) : 'all'}
          onValueChange={val =>
            onYearChange(val === 'all' ? undefined : Number(val))
          }
        >
          <SelectTrigger className="w-[120px] h-9 text-sm bg-background">
            <SelectValue placeholder="Барча йиллар" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Барча йиллар</SelectItem>
            {YEARS.map(y => (
              <SelectItem key={y} value={String(y)}>
                {y}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-2">
        <Select
          value={month ? String(month) : 'all'}
          onValueChange={val =>
            onMonthChange(val === 'all' ? undefined : Number(val))
          }
        >
          <SelectTrigger className="w-[150px] h-9 text-sm bg-background">
            <SelectValue placeholder="Барча ойлар" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Барча ойлар</SelectItem>
            {MONTHS.map(m => (
              <SelectItem key={m.value} value={String(m.value)}>
                {m.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {hasFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            onYearChange(undefined)
            onMonthChange(undefined)
          }}
          className="h-9 bg-transparent text-muted-foreground hover:text-foreground transition-colors duration-150"
        >
          <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
          Тозалаш
        </Button>
      )}

      {typeof totalCount === 'number' && (
        <span className="text-xs text-muted-foreground tabular-nums">
          {totalCount} та хисобот
        </span>
      )}

      <div className="ml-auto">
        <Button
          onClick={onAdd}
          className="h-9 bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm transition-all duration-150 hover:shadow-md"
        >
          <Plus className="mr-1.5 h-4 w-4" />
          Хисобот кушиш
        </Button>
      </div>
    </div>
  )
}
