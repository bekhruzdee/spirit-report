'use client'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { PRODUCT_TYPES } from '@/lib/product-config'
import type { AlcoholReport } from '@/lib/types'
import { Loader2, AlertTriangle } from 'lucide-react'

interface DeleteConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  report: AlcoholReport | null
  onConfirm: () => Promise<void>
  isDeleting: boolean
}

export function DeleteConfirmDialog({
  open,
  onOpenChange,
  report,
  onConfirm,
  isDeleting,
}: DeleteConfirmDialogProps) {
  const productName =
    PRODUCT_TYPES.find(p => p.id === report?.productTypeId)?.name ?? ''

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="bg-card text-card-foreground border-border">
        <AlertDialogHeader>
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
            <AlertTriangle className="h-6 w-6 text-destructive" />
          </div>
          <AlertDialogTitle className="text-center text-foreground">
            Хисоботни учириш?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-center text-muted-foreground">
            &laquo;{productName}&raquo; учун хисоботни учиришни хохлайсизми?
            Бу амални кайтариб булмайди.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-2">
          <AlertDialogCancel disabled={isDeleting} className="text-foreground">
            Бекор килиш
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={async e => {
              e.preventDefault()
              await onConfirm()
            }}
            disabled={isDeleting}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {isDeleting ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Учирилмокда...
              </span>
            ) : (
              'Учириш'
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
