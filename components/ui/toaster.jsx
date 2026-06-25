"use client"

import { useToast } from "@/components/ui/use-toast"
import { cn } from "@/lib/utils"

export function Toaster() {
  const { toasts } = useToast()

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map(({ id, title, description, variant, open }) =>
        open ? (
          <div
            key={id}
            className={cn(
              "pointer-events-auto flex flex-col gap-1 rounded-xl border px-4 py-3 shadow-lg bg-card text-card-foreground transition-all animate-in slide-in-from-bottom-5",
              variant === "destructive" &&
                "border-destructive/30 bg-destructive text-destructive-foreground"
            )}
          >
            {title && <p className="text-sm font-semibold leading-tight">{title}</p>}
            {description && (
              <p className="text-sm opacity-90 leading-snug">{description}</p>
            )}
          </div>
        ) : null
      )}
    </div>
  )
}
