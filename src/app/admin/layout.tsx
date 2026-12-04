import { getAdminSession } from "@/lib/auth";
import { AdminShell } from "@/components/AdminShell";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  // Allow login page without session
  const session = getAdminSession();
  return <AdminLayoutGate session={session}>{children}</AdminLayoutGate>;
}

function AdminLayoutGate({
  session,
  children,
}: {
  session: ReturnType<typeof getAdminSession>;
  children: React.ReactNode;
}) {
  if (!session) {
    return <>{children}</>;
  }
  return <AdminShell user={session}>{children}</AdminShell>;
}
