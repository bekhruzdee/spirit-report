'use client'

import { useEffect, useCallback, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import type { AlcoholReport, FieldKey } from '@/lib/types'
import { PRODUCT_TYPES, MONTHS, isFieldEnabled } from '@/lib/product-config'
import {
  calculateClosingVolume,
  calculateClosingAbsoluteAlcohol,
} from '@/lib/report-calculation'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { Calculator, Loader2 } from 'lucide-react'

const reportSchema = z.object({
  productTypeId: z.number().min(1, 'Выберите тип продукции'),
  year: z.number().min(2000).max(2100),
  month: z.number().min(1).max(12),
  openingVolume: z.number().min(0),
  openingAbsoluteAlcohol: z.number().min(0),
  receivedVolume: z.number().min(0),
  receivedAbsoluteAlcohol: z.number().min(0),
  consumedVolume: z.number().min(0),
  consumedAbsoluteAlcohol: z.number().min(0),
  producedVolume: z.number().min(0),
  producedAbsoluteAlcohol: z.number().min(0),
  soldVolume: z.number().min(0),
  soldAbsoluteAlcohol: z.number().min(0),
  soldSum: z.number().min(0),
  exportVolume: z.number().min(0),
  exportAbsoluteAlcohol: z.number().min(0),
  exportSum: z.number().min(0),
  lossVolume: z.number().min(0),
  ownUseVolume: z.number().min(0),
})

type ReportFormValues = z.infer<typeof reportSchema>

interface ReportFormModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  report?: AlcoholReport | null
  onSubmit: (data: ReportFormValues & { closingVolume: number; closingAbsoluteAlcohol: number }) => Promise<void>
  isSubmitting: boolean
  error?: string | null
}

const FIELD_GROUPS: {
  label: string
  icon: string
  fields: { key: FieldKey; label: string }[]
}[] = [
  {
    label: 'Йил бошига колдик',
    icon: 'opening',
    fields: [
      { key: 'openingVolume', label: 'Хажми' },
      { key: 'openingAbsoluteAlcohol', label: 'Абсолют спирт' },
    ],
  },
  {
    label: 'Кабул килинган / Сарфланган',
    icon: 'received',
    fields: [
      { key: 'receivedVolume', label: 'Кабул килинган (хажми)' },
      { key: 'receivedAbsoluteAlcohol', label: 'Кабул килинган (абс. спирт)' },
      { key: 'consumedVolume', label: 'Сарфланган (хажми)' },
      { key: 'consumedAbsoluteAlcohol', label: 'Сарфланган (абс. спирт)' },
    ],
  },
  {
    label: 'Ишлаб чикариш',
    icon: 'production',
    fields: [
      { key: 'producedVolume', label: 'Хажми' },
      { key: 'producedAbsoluteAlcohol', label: 'Абсолют спирт' },
    ],
  },
  {
    label: 'Реализация',
    icon: 'sales',
    fields: [
      { key: 'soldVolume', label: 'Хажми' },
      { key: 'soldAbsoluteAlcohol', label: 'Абсолют спирт' },
      { key: 'soldSum', label: 'Суммаси' },
    ],
  },
  {
    label: 'Экспорт',
    icon: 'export',
    fields: [
      { key: 'exportVolume', label: 'Хажми' },
      { key: 'exportAbsoluteAlcohol', label: 'Абсолют спирт' },
      { key: 'exportSum', label: 'Суммаси' },
    ],
  },
  {
    label: 'Йукотиш ва Уз эхтиёжи',
    icon: 'loss',
    fields: [
      { key: 'lossVolume', label: 'Йукотиш' },
      { key: 'ownUseVolume', label: 'Уз эхтиёжи учун' },
    ],
  },
]

export function ReportFormModal({
  open,
  onOpenChange,
  report,
  onSubmit,
  isSubmitting,
  error,
}: ReportFormModalProps) {
  const isEditing = !!report
  const [calcHighlight, setCalcHighlight] = useState(false)
  const prevClosingRef = useRef<{ vol: number; alc: number }>({ vol: 0, alc: 0 })

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<ReportFormValues>({
    resolver: zodResolver(reportSchema),
    defaultValues: {
      productTypeId: 0,
      year: new Date().getFullYear(),
      month: new Date().getMonth() + 1,
      openingVolume: 0,
      openingAbsoluteAlcohol: 0,
      receivedVolume: 0,
      receivedAbsoluteAlcohol: 0,
      consumedVolume: 0,
      consumedAbsoluteAlcohol: 0,
      producedVolume: 0,
      producedAbsoluteAlcohol: 0,
      soldVolume: 0,
      soldAbsoluteAlcohol: 0,
      soldSum: 0,
      exportVolume: 0,
      exportAbsoluteAlcohol: 0,
      exportSum: 0,
      lossVolume: 0,
      ownUseVolume: 0,
    },
  })

  const watchedProductType = watch('productTypeId')
  const watchedValues = watch()

  const closingVolume = calculateClosingVolume(watchedValues, watchedProductType)
  const closingAbsoluteAlcohol = calculateClosingAbsoluteAlcohol(watchedValues, watchedProductType)

  // Highlight closing balance when values change
  useEffect(() => {
    if (
      prevClosingRef.current.vol !== closingVolume ||
      prevClosingRef.current.alc !== closingAbsoluteAlcohol
    ) {
      prevClosingRef.current = { vol: closingVolume, alc: closingAbsoluteAlcohol }
      setCalcHighlight(true)
      const timeout = setTimeout(() => setCalcHighlight(false), 800)
      return () => clearTimeout(timeout)
    }
  }, [closingVolume, closingAbsoluteAlcohol])

  useEffect(() => {
    if (open && report) {
      reset({
        productTypeId: report.productTypeId,
        year: report.year,
        month: report.month,
        openingVolume: report.openingVolume,
        openingAbsoluteAlcohol: report.openingAbsoluteAlcohol,
        receivedVolume: report.receivedVolume,
        receivedAbsoluteAlcohol: report.receivedAbsoluteAlcohol,
        consumedVolume: report.consumedVolume,
        consumedAbsoluteAlcohol: report.consumedAbsoluteAlcohol,
        producedVolume: report.producedVolume,
        producedAbsoluteAlcohol: report.producedAbsoluteAlcohol,
        soldVolume: report.soldVolume,
        soldAbsoluteAlcohol: report.soldAbsoluteAlcohol,
        soldSum: report.soldSum,
        exportVolume: report.exportVolume,
        exportAbsoluteAlcohol: report.exportAbsoluteAlcohol,
        exportSum: report.exportSum,
        lossVolume: report.lossVolume,
        ownUseVolume: report.ownUseVolume,
      })
    } else if (open && !report) {
      reset({
        productTypeId: 0,
        year: new Date().getFullYear(),
        month: new Date().getMonth() + 1,
        openingVolume: 0,
        openingAbsoluteAlcohol: 0,
        receivedVolume: 0,
        receivedAbsoluteAlcohol: 0,
        consumedVolume: 0,
        consumedAbsoluteAlcohol: 0,
        producedVolume: 0,
        producedAbsoluteAlcohol: 0,
        soldVolume: 0,
        soldAbsoluteAlcohol: 0,
        soldSum: 0,
        exportVolume: 0,
        exportAbsoluteAlcohol: 0,
        exportSum: 0,
        lossVolume: 0,
        ownUseVolume: 0,
      })
    }
  }, [open, report, reset])

  // Reset disabled fields when product type changes
  useEffect(() => {
    if (watchedProductType > 0) {
      for (const group of FIELD_GROUPS) {
        for (const field of group.fields) {
          if (!isFieldEnabled(watchedProductType, field.key)) {
            setValue(field.key, 0)
          }
        }
      }
    }
  }, [watchedProductType, setValue])

  const handleFormSubmit = useCallback(
    async (data: ReportFormValues) => {
      await onSubmit({
        ...data,
        closingVolume: calculateClosingVolume(data, data.productTypeId),
        closingAbsoluteAlcohol: calculateClosingAbsoluteAlcohol(data, data.productTypeId),
      })
    },
    [onSubmit],
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-card text-card-foreground border-border">
        <DialogHeader className="pb-2">
          <DialogTitle className="text-lg font-bold text-foreground">
            {isEditing ? 'Хисоботни тахрирлаш' : 'Янги хисобот'}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            {isEditing
              ? 'Хисобот маълумотларини узгартиринг ва сакланг.'
              : 'Янги хисобот учун маълумотларни тулдиринг.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="flex flex-col gap-5">
          {/* Product Type, Year, Month */}
          <div className="grid grid-cols-3 gap-3 rounded-lg border border-border bg-secondary/30 p-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="productTypeId" className="text-xs font-semibold text-foreground">
                Махсулот тури
              </Label>
              <Select
                value={watchedProductType ? String(watchedProductType) : ''}
                onValueChange={val => setValue('productTypeId', Number(val))}
                disabled={isEditing}
              >
                <SelectTrigger id="productTypeId" className="h-9 text-sm bg-card">
                  <SelectValue placeholder="Танланг..." />
                </SelectTrigger>
                <SelectContent>
                  {PRODUCT_TYPES.map(pt => (
                    <SelectItem key={pt.id} value={String(pt.id)}>
                      {pt.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.productTypeId && (
                <p className="text-xs text-destructive animate-shake">{errors.productTypeId.message}</p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="year" className="text-xs font-semibold text-foreground">
                Йил
              </Label>
              <Input
                id="year"
                type="number"
                min={2000}
                max={2100}
                className="h-9 text-sm bg-card"
                {...register('year', { valueAsNumber: true })}
                disabled={isEditing}
              />
              {errors.year && (
                <p className="text-xs text-destructive animate-shake">Тугри йилни киритинг</p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="month" className="text-xs font-semibold text-foreground">
                Ой
              </Label>
              <Select
                value={watch('month') ? String(watch('month')) : ''}
                onValueChange={val => setValue('month', Number(val))}
                disabled={isEditing}
              >
                <SelectTrigger id="month" className="h-9 text-sm bg-card">
                  <SelectValue placeholder="Ой..." />
                </SelectTrigger>
                <SelectContent>
                  {MONTHS.map(m => (
                    <SelectItem key={m.value} value={String(m.value)}>
                      {m.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.month && (
                <p className="text-xs text-destructive animate-shake">Ойни танланг</p>
              )}
            </div>
          </div>

          {/* Field groups with transition */}
          {watchedProductType > 0 && (
            <div className="flex flex-col gap-4 animate-fade-in-up">
              {FIELD_GROUPS.map((group, groupIdx) => {
                const hasEnabledField = group.fields.some(f =>
                  isFieldEnabled(watchedProductType, f.key),
                )
                if (!hasEnabledField) return null

                return (
                  <fieldset
                    key={group.label}
                    className="rounded-lg border border-border p-4 animate-fade-in-up"
                    style={{ animationDelay: `${groupIdx * 50}ms` }}
                  >
                    <legend className="px-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      {group.label}
                    </legend>
                    <div className="grid grid-cols-2 gap-3">
                      {group.fields.map(field => {
                        const enabled = isFieldEnabled(watchedProductType, field.key)
                        return (
                          <div
                            key={field.key}
                            className={cn(
                              'flex flex-col gap-1 transition-all duration-200',
                              !enabled && 'opacity-30 pointer-events-none',
                              enabled && 'animate-fade-in',
                            )}
                          >
                            <Label
                              htmlFor={field.key}
                              className="text-[11px] font-medium text-muted-foreground"
                            >
                              {field.label}
                            </Label>
                            <Input
                              id={field.key}
                              type="number"
                              step="0.01"
                              min={0}
                              disabled={!enabled}
                              {...register(field.key, { valueAsNumber: true })}
                              className={cn(
                                'h-8 text-sm tabular-nums bg-card',
                                'transition-all duration-200',
                                'focus:ring-2 focus:ring-primary/30 focus:border-primary',
                              )}
                            />
                          </div>
                        )
                      })}
                    </div>
                  </fieldset>
                )
              })}

              {/* Auto-calculated closing balance */}
              <fieldset
                className={cn(
                  'rounded-lg border-2 border-primary/20 bg-accent p-4 transition-all duration-300',
                  calcHighlight && 'animate-highlight-calc border-primary/40',
                )}
              >
                <legend className="flex items-center gap-1.5 px-2 text-xs font-bold uppercase tracking-wider text-primary">
                  <Calculator className="h-3.5 w-3.5" />
                  Ой охирига колдик (авто)
                </legend>
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <Label className="text-[11px] font-medium text-muted-foreground">
                      Хажми
                    </Label>
                    <div
                      className={cn(
                        'flex h-8 items-center rounded-md border border-primary/20 bg-card px-3 text-sm font-bold text-foreground tabular-nums transition-colors duration-300',
                        calcHighlight && 'bg-accent border-primary/40',
                      )}
                    >
                      {closingVolume.toLocaleString('ru-RU', { maximumFractionDigits: 2 })}
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <Label className="text-[11px] font-medium text-muted-foreground">
                      Абсолют спирт
                    </Label>
                    <div
                      className={cn(
                        'flex h-8 items-center rounded-md border border-primary/20 bg-card px-3 text-sm font-bold text-foreground tabular-nums transition-colors duration-300',
                        calcHighlight && 'bg-accent border-primary/40',
                      )}
                    >
                      {closingAbsoluteAlcohol.toLocaleString('ru-RU', {
                        maximumFractionDigits: 2,
                      })}
                    </div>
                  </div>
                </div>
              </fieldset>
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive animate-shake">
              {error}
            </div>
          )}

          <DialogFooter className="gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
              className="text-foreground"
            >
              Бекор килиш
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || watchedProductType === 0}
              className="bg-primary text-primary-foreground hover:bg-primary/90 min-w-[120px]"
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Сакланмокда...
                </span>
              ) : isEditing ? (
                'Саклаш'
              ) : (
                'Яратиш'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
