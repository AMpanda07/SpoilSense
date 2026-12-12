import { useContext, useCallback } from "react";
import { ToastContext } from "@/lib/toaster";
import { type Toast } from "@/lib/toaster";

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }

  const { addToast, removeToast } = context;

  const toast = useCallback(
    ({
      title,
      description,
      action,
      variant = "default",
    }: {
      title?: string;
      description?: string;
      action?: {
        label: string;
        onAction: () => void;
      };
      variant?: "default" | "destructive";
    }) => {
      addToast({
        title: title || "",
        description,
        action,
        variant,
      });
    },
    [addToast]
  );

  return { toast, removeToast };
}