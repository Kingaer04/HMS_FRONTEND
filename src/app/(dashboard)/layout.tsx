export const dynamic = "force-dynamic";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <div style={{ minHeight: "100vh", background: "#F7F8FC" }}>{children}</div>;
}
