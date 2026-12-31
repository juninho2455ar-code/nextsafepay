



import { toast as toastFn } from '@/components/ui/use-toast'



export function toastSuccess(description: string, title?: string) {
  return toastFn({
    title: title || 'Sucesso',
    description,
    variant: 'success',
  })
}



export function toastError(description: string, title?: string) {
  return toastFn({
    title: title || 'Erro',
    description,
    variant: 'destructive',
  })
}



export function toastInfo(description: string, title?: string) {
  return toastFn({
    title: title || 'Informação',
    description,
    variant: 'default',
  })
}
