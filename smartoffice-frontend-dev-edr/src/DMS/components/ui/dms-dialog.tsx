"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { XIcon } from "lucide-react";
import { cn } from "@/shared/lib/utils";

function DmsDialogOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      className={cn(
        "dms-theme-portal fixed inset-0 z-[100] bg-black/70",
        "data-[state=open]:animate-in data-[state=closed]:animate-out",
        "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
        className,
      )}
      {...props}
    />
  );
}

function DmsDialogContent({
  className,
  children,
  showClose = true,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  showClose?: boolean;
}) {
  return (
    <DialogPrimitive.Portal>
      <DmsDialogOverlay />
      <DialogPrimitive.Content
        className={cn(
          "dms-theme-portal",
          "fixed left-1/2 top-1/2 z-[100] w-[min(92vw,720px)] -translate-x-1/2 -translate-y-1/2",
          "overflow-hidden rounded-xl border border-dms-border bg-dms-surface text-dms-text shadow-2xl",
          "data-[state=open]:animate-in data-[state=closed]:animate-out",
          "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
          "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
          "duration-200 outline-none",
          className,
        )}
        {...props}
      >
        {children}
        {showClose ? (
          <DialogPrimitive.Close
            className={cn(
              "absolute right-4 top-4 rounded-md p-1.5",
              "text-dms-text-secondary transition-colors",
              "hover:bg-dms-hover hover:text-dms-text",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-dms-ring",
            )}
          >
            <XIcon className="h-4 w-4" />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>
        ) : null}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export { DmsDialogContent, DmsDialogOverlay };
