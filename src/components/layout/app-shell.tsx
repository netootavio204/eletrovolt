import Link from "next/link";
import { Brush, FileText, Home, Layers, Menu, Settings, Tags, Users } from "lucide-react";
import { SignOutButton } from "@/components/layout/sign-out-button";

type AppShellProps = {
  children: React.ReactNode;
  userEmail: string;
};

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/clients", label: "Clientes", icon: Users },
  { href: "/categories", label: "Categorias", icon: Tags },
  { href: "/services", label: "Servicos", icon: Layers },
  { href: "/quotes", label: "Orcamentos", icon: FileText },
  { href: "/work-orders", label: "Ordens de servico", icon: Brush },
  { href: "/settings", label: "Configuracoes", icon: Settings }
];

export function AppShell({ children, userEmail }: AppShellProps) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-white px-4 py-5 lg:flex lg:flex-col">
        <Link className="flex items-center gap-3 rounded-lg px-2 py-1 transition hover:bg-slate-50" href="/dashboard">
          <span className="flex h-11 w-11 items-center justify-center rounded-md bg-graphite text-white shadow-sm">
            <Brush size={22} aria-hidden="true" />
          </span>
          <span>
            <span className="block text-lg font-semibold text-slate-950">PintaOS</span>
            <span className="block text-xs text-slate-500">Orcamentos e OS</span>
          </span>
        </Link>
        <nav className="mt-8 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                className="flex min-h-10 items-center gap-3 rounded-md px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-brand-blue"
                href={item.href}
                key={item.href}
              >
                <Icon size={18} aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto rounded-lg bg-slate-50 p-3 text-xs leading-5 text-slate-600">
          <span className="block font-semibold text-slate-800">Conta conectada</span>
          <span className="mt-1 block break-all">{userEmail}</span>
        </div>
      </aside>
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 px-4 py-3 shadow-sm backdrop-blur lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <Link className="flex items-center gap-2 lg:hidden" href="/dashboard">
              <Brush size={22} className="text-brand-blue" aria-hidden="true" />
              <span className="font-semibold text-slate-950">PintaOS</span>
            </Link>
            <div className="hidden text-sm text-slate-600 lg:block">{userEmail}</div>
            <SignOutButton />
          </div>
          <details className="mt-3 lg:hidden">
            <summary className="inline-flex min-h-10 cursor-pointer list-none items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700">
              <Menu size={16} aria-hidden="true" />
              Menu
            </summary>
            <nav className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    className="flex min-h-11 items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-700"
                    href={item.href}
                    key={item.href}
                  >
                    <Icon size={16} aria-hidden="true" />
                    <span className="min-w-0 truncate">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </details>
        </header>
        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-5 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
