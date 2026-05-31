import { AssistantRuntimeProvider } from "@assistant-ui/react";
import { LogOut, LayoutDashboard, Wallet, FileWarning, Clock } from "lucide-react";
import { useAuth } from "@/auth/AuthContext";
import { useCompanyRuntime } from "@/lib/runtime";
import { GenerativeTools } from "@/components/generative";
import { Chat } from "@/components/chat/Chat";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

function Kpi({ icon, label, hint }: { icon: React.ReactNode; label: string; hint: string }) {
  return (
    <Card>
      <CardHeader className="flex-row items-center gap-2">
        {icon}
        <CardTitle className="text-sm">{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-xs text-muted-foreground">{hint}</p>
      </CardContent>
    </Card>
  );
}

export function Dashboard() {
  const { user, logout } = useAuth();
  const { runtime, pending, resolveInterrupt, newThread } = useCompanyRuntime();

  return (
    <AssistantRuntimeProvider runtime={runtime}>
      {/* Registra las tool UIs (Generative UI) en el árbol del runtime */}
      <GenerativeTools />

      <div className="flex h-screen">
        {/* ─── Panel principal ─── */}
        <main className="flex flex-1 flex-col overflow-hidden">
          <header className="flex items-center justify-between border-b border-border px-6 py-3">
            <div className="flex items-center gap-2">
              <LayoutDashboard className="h-5 w-5" />
              <h1 className="text-lg font-semibold">Company AI · Cuentas Corrientes</h1>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <span className="text-muted-foreground">
                {user?.nombre} · <span className="font-medium">{user?.rol}</span>
              </span>
              <Button variant="outline" size="sm" onClick={logout}>
                <LogOut className="h-4 w-4" /> Salir
              </Button>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto p-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <Kpi icon={<Wallet className="h-4 w-4" />} label="Saldos" hint="Preguntá: “saldo de <cliente>”" />
              <Kpi icon={<FileWarning className="h-4 w-4" />} label="Facturas vencidas" hint="Preguntá: “facturas vencidas”" />
              <Kpi icon={<Clock className="h-4 w-4" />} label="Aging" hint="Preguntá: “aging de deuda”" />
            </div>

            <div className="mt-6 rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              Usá el asistente de la derecha. Las respuestas con datos se muestran como
              componentes visuales (Generative UI) dentro del chat.
            </div>
          </div>
        </main>

        {/* ─── Chat lateral (assistant-ui) ─── */}
        <aside className="w-[420px] shrink-0 border-l border-border">
          <Chat pending={pending} onResolve={resolveInterrupt} onNewThread={newThread} />
        </aside>
      </div>
    </AssistantRuntimeProvider>
  );
}
