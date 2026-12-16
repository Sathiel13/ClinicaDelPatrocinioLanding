import { LogOut, UserRound } from "lucide-react";
import { requireUser } from "@/lib/admin/auth";
import { logout } from "@/lib/admin/auth-actions";

/** Reads the session: render inside <Suspense>. */
export async function UserMenu() {
  const user = await requireUser();
  return (
    <div className="flex items-center gap-2">
      <span className="hidden max-w-48 items-center gap-1.5 truncate text-sm text-slate-600 sm:flex">
        <UserRound className="size-4 shrink-0 text-sky-600" />
        <span className="truncate">{user.email}</span>
      </span>
      <form action={logout}>
        <button
          type="submit"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-navy"
        >
          <LogOut className="size-4" />
          <span className="hidden sm:inline">Salir</span>
        </button>
      </form>
    </div>
  );
}
