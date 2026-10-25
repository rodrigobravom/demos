// Telas logadas. O acesso é controlado pelo proxy (src/proxy.ts).
export default function AppLayout({ children }: LayoutProps<"/">) {
  return <div className="flex flex-1 flex-col">{children}</div>;
}
