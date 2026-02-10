'use client'

import { useState, useCallback } from 'react'
import { useReports } from '@/hooks/use-reports'
import { ReportTable } from '@/components/report-table'
import { ReportFormModal } from '@/components/report-form-modal'
import { DeleteConfirmDialog } from '@/components/delete-confirm-dialog'
import { ReportFilters } from '@/components/report-filters'
import type { AlcoholReport } from '@/lib/types'
import { Toaster, toast } from 'sonner'
import { FileSpreadsheet } from 'lucide-react'

export default function HomePage() {
  const [filterYear, setFilterYear] = useState<number | undefined>(undefined)
  const [filterMonth, setFilterMonth] = useState<number | undefined>(undefined)

  const { reports, isLoading, error, createReport, updateReport, deleteReport } =
    useReports(filterYear, filterMonth)

  const [formOpen, setFormOpen] = useState(false)
  const [editingReport, setEditingReport] = useState<AlcoholReport | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deletingReport, setDeletingReport] = useState<AlcoholReport | null>(null)
  const [highlightId, setHighlightId] = useState<string | null>(null)

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const handleAdd = useCallback(() => {
    setEditingReport(null)
    setFormError(null)
    setFormOpen(true)
  }, [])

  const handleEdit = useCallback((report: AlcoholReport) => {
    setEditingReport(report)
    setFormError(null)
    setFormOpen(true)
  }, [])

  const handleDeleteClick = useCallback((report: AlcoholReport) => {
    setDeletingReport(report)
    setDeleteOpen(true)
  }, [])

  const handleFormSubmit = useCallback(
    async (data: Record<string, unknown>) => {
      setIsSubmitting(true)
      setFormError(null)
      try {
        if (editingReport) {
          await updateReport(editingReport.id, data as Partial<AlcoholReport>)
          setFormOpen(false)
          setEditingReport(null)
          setHighlightId(editingReport.id)
          setTimeout(() => setHighlightId(null), 1500)
          toast.success('Хисобот муваффакиятли янгиланди')
        } else {
          const created = await createReport(data as Omit<AlcoholReport, 'id'>)
          setFormOpen(false)
          setEditingReport(null)
          if (created?.id) {
            setHighlightId(created.id)
            setTimeout(() => setHighlightId(null), 1500)
          }
          toast.success('Янги хисобот муваффакиятли яратилди')
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Хатолик юз берди'
        setFormError(message)
        toast.error(message)
      } finally {
        setIsSubmitting(false)
      }
    },
    [editingReport, createReport, updateReport],
  )

  const handleDeleteConfirm = useCallback(async () => {
    if (!deletingReport) return
    setIsDeleting(true)
    try {
      await deleteReport(deletingReport.id)
      setDeleteOpen(false)
      setDeletingReport(null)
      toast.success('Хисобот учирилди')
    } catch {
      toast.error('Учиришда хатолик юз берди')
    } finally {
      setIsDeleting(false)
    }
  }, [deletingReport, deleteReport])

  return (
    <main className="min-h-screen bg-background">
      <Toaster
        position="top-right"
        toastOptions={{
          className: 'text-sm',
          duration: 3000,
        }}
      />

      {/* Header */}
      <header className="border-b border-primary/20 bg-[hsl(var(--report-header))]">
        <div className="mx-auto flex items-center gap-4 max-w-[1600px] px-6 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[hsl(var(--report-header-text))]/15">
            <FileSpreadsheet className="h-5 w-5 text-[hsl(var(--report-header-text))]" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-[hsl(var(--report-header-text))]">
              Спиртли ичимликлар ишлаб чикариш ва сотиш хисоботи
            </h1>
            <p className="mt-0.5 text-xs text-[hsl(var(--report-header-text))]/70 leading-relaxed">
              Алкогол махсулотлари буйича ойлик хисобот тизими
            </p>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="mx-auto max-w-[1600px] px-6 py-6">
        {/* Filters */}
        <div className="mb-5 animate-fade-in-up">
          <ReportFilters
            year={filterYear}
            month={filterMonth}
            onYearChange={setFilterYear}
            onMonthChange={setFilterMonth}
            onAdd={handleAdd}
            totalCount={reports.length}
          />
        </div>

        {/* Error State */}
        {error && !isLoading && (
          <div className="mb-5 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive animate-fade-in">
            Маълумотларни юклашда хатолик. Саxифани янгиланг.
          </div>
        )}

        {/* Table */}
        <div className="animate-fade-in-up" style={{ animationDelay: '100ms' }}>
          <ReportTable
            reports={reports}
            onEdit={handleEdit}
            onDelete={handleDeleteClick}
            isLoading={isLoading}
            highlightId={highlightId}
          />
        </div>
      </div>

      {/* Form Modal */}
      <ReportFormModal
        open={formOpen}
        onOpenChange={open => {
          setFormOpen(open)
          if (!open) {
            setEditingReport(null)
            setFormError(null)
          }
        }}
        report={editingReport}
        onSubmit={handleFormSubmit}
        isSubmitting={isSubmitting}
        error={formError}
      />

      {/* Delete Confirmation */}
      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={open => {
          setDeleteOpen(open)
          if (!open) setDeletingReport(null)
        }}
        report={deletingReport}
        onConfirm={handleDeleteConfirm}
        isDeleting={isDeleting}
      />
    </main>
  )
}
