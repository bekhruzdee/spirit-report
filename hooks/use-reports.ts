import useSWR from 'swr'
import type { AlcoholReport } from '@/lib/types'

const fetcher = (url: string) => fetch(url).then(res => res.json())

export function useReports(year?: number, month?: number) {
  const params = new URLSearchParams()
  if (year) params.set('year', String(year))
  if (month) params.set('month', String(month))

  const queryString = params.toString()
  const url = `/api/reports${queryString ? `?${queryString}` : ''}`

  const { data, error, isLoading, mutate } = useSWR<AlcoholReport[]>(url, fetcher)

  const createReport = async (report: Omit<AlcoholReport, 'id'>) => {
    const res = await fetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(report),
    })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.error || 'Ошибка при создании отчёта')
    }
    const created = await res.json()
    mutate()
    return created as AlcoholReport
  }

  const updateReport = async (id: string, report: Partial<AlcoholReport>) => {
    const res = await fetch(`/api/reports/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(report),
    })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.error || 'Ошибка при обновлении отчёта')
    }
    const updated = await res.json()
    mutate()
    return updated as AlcoholReport
  }

  const deleteReport = async (id: string) => {
    const res = await fetch(`/api/reports/${id}`, {
      method: 'DELETE',
    })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.error || 'Ошибка при удалении отчёта')
    }
    mutate()
  }

  return {
    reports: data ?? [],
    isLoading,
    error,
    createReport,
    updateReport,
    deleteReport,
    mutate,
  }
}
