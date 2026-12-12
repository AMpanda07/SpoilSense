import { useState, useCallback } from "react";
import { ToastProvider, ToastView } from "@/lib/toaster";
import { X } from "lucide-react";

export function Toaster() {
  return (
    <ToastProvider>
      <ToastView />
    </ToastProvider>
  );
}