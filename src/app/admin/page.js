import AdminDashboard from "@/components/admin/AdminDashboard";

export const metadata = {
  title: "Admin | Croché Atelier",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminDashboard />;
}
