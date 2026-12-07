"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { AdminUsersTable } from "@/components/admin/admin-users-table";
import { InviteUserDialog } from "@/components/admin/invite-user-dialog";
import { Button } from "@/components/ui/button";
import { FormsTableSkeleton } from "@/components/shared/loading-state";
import { ApiError } from "@/lib/api-client";
import { getUsers, updateUserRole, type UserPage } from "@/lib/users-api";
import type { User, UserRole } from "@/types/auth";

const PAGE_SIZE = 20;

function getLoadError(error: unknown): string {
  if (error instanceof ApiError && error.status === 403) {
    return "You need an admin account to manage Pulse users.";
  }
  if (error instanceof ApiError && error.status === 0) {
    return "We could not reach the server. Check your connection and try again.";
  }
  return "We could not load users. Please try again.";
}

function getRoleUpdateError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 0) {
      return "We could not reach the server. Your role change was not saved.";
    }
    if (error.status === 400) {
      return error.details[0] ?? "Choose a valid role and try again.";
    }
    if (error.status === 401) {
      return "Your session has expired. Sign in again before changing a role.";
    }
    if (error.status === 403) {
      return "Only admins can change user roles.";
    }
    if (error.status === 404) {
      return "This user could not be found. Refresh the list and try again.";
    }
  }
  return "We could not update this role. Please try again.";
}

export default function AdminPage() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const router = useRouter();
  const [roleFilter, setRoleFilter] = useState<"all" | UserRole>("all");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<UserPage | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [roleUpdateError, setRoleUpdateError] = useState<string | null>(null);
  const [updatingRoleUserId, setUpdatingRoleUserId] = useState<string | null>(null);

  const isAdmin = user?.role === "admin";

  useEffect(() => {
    if (!isAuthLoading && user && !isAdmin) router.replace("/forms");
  }, [isAdmin, isAuthLoading, router, user]);

  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;

    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const result = await getUsers({
          page,
          limit: PAGE_SIZE,
          role: roleFilter === "all" ? undefined : roleFilter,
        });
        if (!cancelled) setData(result);
      } catch (loadError) {
        if (!cancelled) setError(getLoadError(loadError));
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [isAdmin, page, reloadKey, roleFilter]);

  function handleUserCreated(createdUser: User) {
    setNotice(`${createdUser.name} was added.`);
    setRoleUpdateError(null);
    setPage(1);
    setReloadKey((key) => key + 1);
  }

  async function handleRoleChange(userId: string, role: UserRole) {
    const currentUser = data?.items.find((item) => item.id === userId);
    if (!currentUser || currentUser.role === role) return;

    setNotice(null);
    setRoleUpdateError(null);
    setUpdatingRoleUserId(userId);
    try {
      const updatedUser = await updateUserRole(userId, role);
      if (roleFilter !== "all" && role !== roleFilter) {
        setData((current) =>
          current
            ? {
                ...current,
                items: current.items.filter((item) => item.id !== userId),
                total: Math.max(0, current.total - 1),
              }
            : current,
        );
        setPage(1);
        setReloadKey((key) => key + 1);
      } else {
        setData((current) =>
          current
            ? {
                ...current,
                items: current.items.map((item) =>
                  item.id === userId ? { ...item, ...updatedUser } : item,
                ),
              }
            : current,
        );
      }
      setNotice(`${updatedUser.name}'s role was updated to ${updatedUser.role}.`);
    } catch (updateError) {
      setRoleUpdateError(getRoleUpdateError(updateError));
    } finally {
      setUpdatingRoleUserId(null);
    }
  }

  if (isAuthLoading || !user) return null;
  if (!isAdmin) return null;

  const totalPages = data
    ? Math.max(1, Math.ceil(data.total / data.limit))
    : 1;

  return (
    <main className="w-full flex-1">
      <header className="flex flex-col gap-4 border-b border-slate-200 bg-white px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Users</h1>
          <p className="mt-1 text-sm text-slate-500">
            View Pulse accounts and create new ones.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => setIsCreateOpen(true)}
          className="h-11 rounded-xl bg-[#050d63] px-5 font-semibold hover:bg-[#0a1580]"
        >
          Create user
        </Button>
      </header>

      <div className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-8">
        <div className="flex flex-col gap-4 border-l-2 border-[#050d63] pl-3 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
          <p>
            New accounts can be created with an admin, creator, or respondent role.
            Change an existing user's role from the Role menu in their row.
          </p>
          <div className="flex items-center gap-2">
            <label htmlFor="role-filter" className="text-sm font-medium text-slate-700">
              Role
            </label>
            <select
              id="role-filter"
              value={roleFilter}
              onChange={(event) => {
                setRoleFilter(event.target.value as "all" | UserRole);
                setPage(1);
                setNotice(null);
                setRoleUpdateError(null);
              }}
              className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-[#050d63] focus:ring-2 focus:ring-[#050d63]/20"
            >
              <option value="all">All roles</option>
              <option value="admin">Admin</option>
              <option value="creator">Creator</option>
              <option value="respondent">Respondent</option>
            </select>
          </div>
        </div>

        {notice && (
          <p role="status" className="rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800">
            {notice}
          </p>
        )}
        {roleUpdateError && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {roleUpdateError}
          </p>
        )}

        {error ? (
          <div className="rounded-2xl border border-red-200 bg-white px-6 py-10 text-center">
            <p role="alert" className="text-sm text-red-700">{error}</p>
            <Button
              type="button"
              variant="outline"
              onClick={() => setReloadKey((key) => key + 1)}
              className="mt-4"
            >
              Try again
            </Button>
          </div>
        ) : isLoading && !data ? (
          <FormsTableSkeleton />
        ) : data && data.items.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
            <h2 className="font-semibold text-slate-900">No users found</h2>
            <p className="mt-2 text-sm text-slate-500">
              {roleFilter === "all"
                ? "Create the first Pulse account to get started."
                : "There are no users with this role."}
            </p>
          </div>
        ) : data ? (
          <>
            <AdminUsersTable
              users={data.items}
              updatingUserId={updatingRoleUserId}
              onRoleChange={(userId, role) => void handleRoleChange(userId, role)}
            />
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-500">
                {data.total} {data.total === 1 ? "user" : "users"}
                {roleFilter !== "all" && ` · ${roleFilter} role`}
              </p>
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isLoading || page <= 1}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                >
                  Previous
                </Button>
                <span className="text-sm text-slate-600">
                  Page {page} of {totalPages}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  disabled={isLoading || page >= totalPages}
                  onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        ) : (
          <FormsTableSkeleton />
        )}
      </div>

      <InviteUserDialog
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        onCreated={handleUserCreated}
      />
    </main>
  );
}
