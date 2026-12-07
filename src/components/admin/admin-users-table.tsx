import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { User, UserRole } from "@/types/auth";

interface AdminUsersTableProps {
  users: User[];
  updatingUserId: string | null;
  onRoleChange: (userId: string, role: UserRole) => void;
}

export function AdminUsersTable({
  users,
  updatingUserId,
  onRoleChange,
}: AdminUsersTableProps) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
      <Table>
        <TableHeader className="bg-slate-50">
          <TableRow className="hover:bg-slate-50">
            <TableHead className="h-12 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Person
            </TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Role
            </TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Status
            </TableHead>
            <TableHead className="whitespace-nowrap text-xs font-semibold uppercase tracking-wider text-slate-500">
              Forms owned
            </TableHead>
            <TableHead className="px-6 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Created
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id}>
              <TableCell className="px-6 py-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e4e9fd] text-sm font-semibold text-[#050d63]"
                  >
                    {user.name.trim().charAt(0).toUpperCase() || "?"}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900">{user.name}</p>
                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <label className="sr-only" htmlFor={`user-role-${user.id}`}>
                  Role for {user.name}
                </label>
                <select
                  id={`user-role-${user.id}`}
                  value={user.role}
                  disabled={updatingUserId !== null}
                  aria-busy={updatingUserId === user.id}
                  onChange={(event) =>
                    onRoleChange(user.id, event.target.value as UserRole)
                  }
                  className="h-10 min-w-32 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium capitalize text-slate-800 outline-none focus:border-[#050d63] focus:ring-2 focus:ring-[#050d63]/20 disabled:cursor-wait disabled:opacity-60"
                >
                  <option value="admin">Admin</option>
                  <option value="creator">Creator</option>
                  <option value="respondent">Respondent</option>
                </select>
                {updatingUserId === user.id && (
                  <span role="status" className="sr-only">
                    Updating {user.name}&apos;s role
                  </span>
                )}
              </TableCell>
              <TableCell>
                {user.status ? (
                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                      ["active", "enabled"].includes(user.status.toLowerCase())
                        ? "bg-green-50 text-green-700"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {user.status.toLowerCase().replaceAll("_", " ")}
                  </span>
                ) : (
                  <span className="text-sm text-slate-400">—</span>
                )}
              </TableCell>
              <TableCell className="text-sm text-slate-700">
                {user.formsOwned ?? "—"}
              </TableCell>
              <TableCell className="whitespace-nowrap px-6 text-sm text-slate-500">
                {new Date(user.created_at).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
