import { AppShell } from "@/components/ui-custom/AppShell";
import { Sidebar } from "@/components/ui-custom/Sidebar";
import { RouteTransition } from "@/components/app/route-transition";
import { ToastProvider } from "@/components/ui/toast";
import { ZyronChat } from "@/components/zyron/zyron-chat";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell sidebar={<Sidebar />}>
      <ToastProvider>
        <RouteTransition>{children}</RouteTransition>
        <ZyronChat />
      </ToastProvider>
    </AppShell>
  );
}