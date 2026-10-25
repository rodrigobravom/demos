import { BottomNav } from "@/components/nav/BottomNav";
import { Sidebar } from "@/components/nav/Sidebar";
import { MiniPlayer } from "@/components/player/MiniPlayer";
import { PlayerProvider } from "@/components/player/PlayerProvider";
import { ToastProvider } from "@/components/ui/Toast";

// Telas logadas. O acesso é controlado pelo proxy (src/proxy.ts).
// O player fica aqui para continuar tocando enquanto a pessoa navega.
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <ToastProvider>
      <PlayerProvider>
        <div className="flex flex-1">
          <Sidebar />
          <div className="min-w-0 flex-1 pb-[calc(9rem+env(safe-area-inset-bottom))] md:pb-24">{children}</div>
        </div>
        <MiniPlayer />
        <BottomNav />
      </PlayerProvider>
    </ToastProvider>
  );
}
