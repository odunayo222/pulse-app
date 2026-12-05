"use client";

import { UserRoleControl } from "@/components/admin/user-management-actions";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { User } from "@/types/auth";

const headClass = "text-xs font-semibold uppercase tracking-wider text-slate-500";

function formatJoined(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function AdminUsersTable({
  users,
  currentUserId,
  onUserChanged,
  onError,
}: {
  users: User[];
  currentUserId: string;
  onUserChanged: (user: User) => void;
  onError: (message: string) => void;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <Table>
        <TableHeader className="bg-slate-50">
          <TableRow className="hover:bg-slate-50">
            <TableHead className={`h-12 px-4 sm:px-6 ${headClass}`}>Person</TableHead>
            <TableHead className={headClass}>Role</TableHead>
            <TableHead className={`hidden sm:table-cell ${headClass}`}>Added</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id} className="hover:bg-slate-50">
              <TableCell className="px-4 py-4 sm:px-6">
                <p className="font-semibold text-slate-900">{user.name}</p>
                <p className="text-xs text-slate-500">{user.email}</p>
              </TableCell>
              <TableCell>
                <UserRoleControl
                  user={user}
                  isSelf={user.id === currentUserId}
                  onChanged={onUserChanged}
                  onError={onError}
                />
              </TableCell>
              <TableCell className="hidden text-sm text-slate-600 sm:table-cell">
                {formatJoined(user.created_at)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
