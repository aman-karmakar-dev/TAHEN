import * as Dialog from '@radix-ui/react-dialog'
import { Icon } from '../discovery/primitives'

export default function ConfirmDialog({ open, onOpenChange, title, body, confirmLabel = 'Confirm', onConfirm, tone = 'default' }) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay fixed inset-0 z-50 bg-moss/70" />
        <Dialog.Content className="dialog-content fixed left-1/2 top-1/2 z-50 w-[min(30rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 border border-stone bg-porcelain p-7 text-moss sm:p-9">
          <div className="flex items-center justify-between border-b border-stone pb-4">
            <p className="text-[0.6rem] font-semibold uppercase tracking-label text-clay-deep">Please confirm</p>
            <Dialog.Close className="text-lichen transition-colors hover:text-clay-deep" aria-label="Close dialog">
              <Icon name="close" size={18} />
            </Dialog.Close>
          </div>
          <Dialog.Title className="mt-6 font-display text-3xl leading-tight font-light tracking-display sm:text-4xl">{title}</Dialog.Title>
          <Dialog.Description className="mt-4 text-sm leading-relaxed text-lichen-deep">{body}</Dialog.Description>
          <div className="mt-9 flex flex-wrap items-center justify-end gap-4">
            <Dialog.Close className="border-b border-stone pb-1 text-xs font-semibold uppercase tracking-label text-lichen transition-colors hover:text-moss">Keep it</Dialog.Close>
            <button
              type="button"
              onClick={onConfirm}
              className={`border-b pb-1 text-xs font-semibold uppercase tracking-label transition-colors ${tone === 'danger' ? 'border-clay-deep text-clay-deep hover:text-moss' : 'border-moss text-moss hover:text-clay-deep'}`}
            >
              {confirmLabel}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
