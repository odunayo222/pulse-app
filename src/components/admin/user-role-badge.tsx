import { Badge } from "@/components/ui/badge";
import type { UserRole } from "@/types/auth";

const roleStyles: Record<UserRole, string> = {
  admin: "bg-[#e4e9fd] text-[#050d63] hover:bg-[#e4e9fd]",
  creator: "bg-slate-100 text-slate-700 hover:bg-slate-100",
  respondent: "bg-amber-50 text-amber-800 hover:bg-amber-50",
};

export function UserRoleBadge({ role }: { role: UserRole }) {
  return (
    <Badge className={`h-6 rounded-full px-3 text-xs font-semibold capitalize ${roleStyles[role]}`}>
      {role}
    </Badge>
  );
}
