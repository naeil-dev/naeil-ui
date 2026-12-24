"use client";

import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";

/** A button that opens and closes what follows it. The content stays in the page, so it is found by search and works without a second request. */
export function Fold({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button type="button" variant="outline" className={className} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        {label}<ChevronDown aria-hidden />
      </Button>
      <div id={id} hidden={!open}>{children}</div>
    </>
  );
}
