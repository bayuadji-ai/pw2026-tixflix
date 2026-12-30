import { requireAdmin } from "@/lib/session";

export const metadata = {
  title: "Dashboard | TixFlix",
  description: "Halaman admin TixFlix",
};

export default async function Page() {
  const { user } = await requireAdmin();
  return <main className="p-6">Halo admin, {user.name}</main>;
}
