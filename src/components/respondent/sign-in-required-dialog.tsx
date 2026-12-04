"use client";

import Link from "next/link";
import { LogIn } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface SignInRequiredDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Where to come back to after signing in, e.g. "/f/team-survey". */
  returnPath: string;
}

/**
 * Shown on page load when a form records who responds and the visitor is
 * not signed in, so they find out before answering, not after pressing Submit.
 */
export function SignInRequiredDialog({
  open,
  onOpenChange,
  returnPath,
}: SignInRequiredDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Sign in to answer this form</DialogTitle>
          <DialogDescription>
            This form records who responds, so you need to be signed in
            before you can submit. You will come straight back here
            afterwards.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-900 hover:bg-slate-50"
          >
            Just look at the questions
          </button>
          <Link
            href={`/signin?next=${encodeURIComponent(returnPath)}`}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#050d63] px-4 text-sm font-semibold text-white hover:bg-[#0a1580]"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            Sign in
          </Link>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
