import * as React from "react";
import { useCallback } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";

export type Toast = {
  id: string;
  title: string;
  description?: string;
  action?: {
    label: string;
    onAction: () => void;
  };
  variant?: "default" | "destructive";
};

const toastVariants = cva(
  "group pointer-exclusive absolute flex items-center justify-space-between gap-2 rounded-md border p-3 pr-6 shadow-lg transition-all data-[state=open]:animate-in data-[state=closed]:slide-out-to-top-4 data-[state=retracted]:slide-out-to-top-4 data-[state=hidden]:animate-out",
  {
    variants: {
      variant: {
        default: "bg-background border shadow-foreground",
        destructive: "destructive bg-destructive text-destructive-foreground border-destructive shadow-destructive",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

type ToastViewProps = VariantProps<typeof toastVariants>;

export const ToastContext = React.createContext<{
  toasts: Toast[];
  addToast: (toast: Omit<Toast, "id">) => void;
  removeToast: (id: string) => void;
}>({
  toasts: [],
  addToast: () => {},
  removeToast: () => {},
});

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<Toast[]>([]);

  const addToast = useCallback((toast: Omit<Toast, "id">) => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, ...toast }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
    </ToastContext.Provider>
  );
}

export function ToastView({ variant }: ToastViewProps) {
  const { toasts, removeToast } = React.useContext(ToastContext);

  return (
    <div className="fixed top-0 z-50 flex w-full max-w-sm flex-col gap-4 p-4">
      {toasts.map(({ id, title, description, action, variant: toastVariant }) => (
        <div
          key={id}
          className={cn(toastVariants({ variant: toastVariant || variant }))}
          role="alert"
          aria-live="assertive"
          tabIndex={-1}
        >
          <div className="grid gap-1 w-full">
            {title && <div className="font-semibold">{title}</div>}
            {description && (
              <div className="text-sm opacity-90 [&>p]:leading-relaxed [&>p]:text-sm">
                {description}
              </div>
            )}
          </div>
          {action && (
            <button
              className="inline-flex h-8 shrink-0 items-center justify-center rounded-md border bg-transparent text-sm font-medium transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disable-pointer-events:none [&>svg]:pointer-events-none [&>svg]:size-4 [&>svg]:opacity-50"
              onClick={() => action.onAction()}
            >
              {action.label}
            </button>
          )}
          <button
            className="absolute right-2 top-2 rounded-md p-1 opacity-50 transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 hover:text-accent-foreground disabled:pointer-events-none"
            onClick={() => removeToast(id)}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}