import { BottomNav } from "@/components/nav/BottomNav";
import { Sidebar } from "@/components/nav/Sidebar";
import { ToastProvider } from "@/components/ui/Toast";

// Telas logadas. O acesso é controlado pelo proxy (src/proxy.ts).
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <ToastProvider>
      <div className="flex flex-1">
        <Sidebar />
        <div className="min-w-0 flex-1 pb-[calc(3.5rem+env(safe-area-inset-bottom))] md:pb-0">{children}</div>
      </div>
      <BottomNav />
    </ToastProvider>
  );
}
