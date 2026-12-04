"use client";

import { useId, useState, type FormEvent } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/lib/api-client";
import { createUser } from "@/lib/users-api";
import type { User, UserRole } from "@/types/auth";

interface InviteUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (user: User) => void;
}

function getCreateError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 409) return "An account with this email already exists.";
    if (error.status === 403) return "Only an admin can create Pulse accounts.";
    if (error.details.length) return error.details.join(" ");
    if (error.status === 0) return "We could not reach the server. Check your connection and try again.";
  }
  return "We could not create this user. Please try again.";
}

export function InviteUserDialog({
  open,
  onOpenChange,
  onCreated,
}: InviteUserDialogProps) {
  const id = useId();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("creator");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const createdUser = await createUser({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role,
      });
      setName("");
      setEmail("");
      setPassword("");
      setRole("creator");
      onOpenChange(false);
      onCreated(createdUser);
    } catch (createError) {
      setError(getCreateError(createError));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg p-6">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-slate-900">
            Create a user
          </DialogTitle>
          <DialogDescription>
            Create a Pulse account and choose its initial role. This form sends the initial password to the API; it does not send an invitation email.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor={`${id}-name`}>Full name</Label>
            <Input
              id={`${id}-name`}
              autoComplete="name"
              required
              maxLength={120}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="h-11"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor={`${id}-email`}>Email address</Label>
            <Input
              id={`${id}-email`}
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="h-11"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor={`${id}-password`}>Initial password</Label>
            <Input
              id={`${id}-password`}
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="h-11"
              aria-describedby={`${id}-password-help`}
            />
            <p id={`${id}-password-help`} className="text-xs text-slate-500">
              Use at least 8 characters. Do not reuse an existing password.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor={`${id}-role`}>Role</Label>
            <select
              id={`${id}-role`}
              required
              value={role}
              onChange={(event) => setRole(event.target.value as UserRole)}
              className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-[#050d63] focus:ring-2 focus:ring-[#050d63]/20"
            >
              <option value="creator">Creator</option>
              <option value="respondent">Respondent</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <DialogFooter className="mt-6">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              aria-busy={isSubmitting}
              className="bg-[#050d63] hover:bg-[#0a1580]"
            >
              {isSubmitting ? "Creating…" : "Create user"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
