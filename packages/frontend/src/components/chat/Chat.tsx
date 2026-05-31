import { ThreadPrimitive, MessagePrimitive, ComposerPrimitive } from "@assistant-ui/react";
import { SendHorizonal, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PaymentConfirm } from "./PaymentConfirm";
import type { PendingInterrupt } from "@/lib/runtime";

const SUGERENCIAS = [
  "¿Cuál es el saldo de Distribuidora Norte?",
  "Mostrame las facturas vencidas",
  "Aging de deuda de Comercial del Sur",
];

function UserMessage() {
  return (
    <MessagePrimitive.Root className="mb-3 flex justify-end">
      <div className="max-w-[85%] rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground">
        <MessagePrimitive.Content />
      </div>
    </MessagePrimitive.Root>
  );
}

function AssistantMessage() {
  return (
    <MessagePrimitive.Root className="mb-3">
      <div className="max-w-full rounded-lg bg-muted px-3 py-2 text-sm">
        <MessagePrimitive.Content />
      </div>
    </MessagePrimitive.Root>
  );
}

interface Props {
  pending: PendingInterrupt | null;
  onResolve: (approved: boolean) => void;
  onNewThread: () => void;
}

export function Chat({ pending, onResolve, onNewThread }: Props) {
  return (
    <ThreadPrimitive.Root className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <span className="text-sm font-semibold">Asistente</span>
        <Button variant="ghost" size="sm" onClick={onNewThread}>
          <Plus className="h-4 w-4" /> Nuevo
        </Button>
      </div>

      <ThreadPrimitive.Viewport className="flex-1 overflow-y-auto px-3 py-4">
        <ThreadPrimitive.Empty>
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              Preguntá sobre saldos, facturas, aging o registrá un pago.
            </p>
            {SUGERENCIAS.map((s) => (
              <ThreadPrimitive.Suggestion
                key={s}
                prompt={s}
                method="replace"
                autoSend
                className="block w-full cursor-pointer rounded-md border border-border px-3 py-2 text-left text-sm hover:bg-accent"
              >
                {s}
              </ThreadPrimitive.Suggestion>
            ))}
          </div>
        </ThreadPrimitive.Empty>

        <ThreadPrimitive.Messages
          components={{ UserMessage, AssistantMessage }}
        />
      </ThreadPrimitive.Viewport>

      {pending && <PaymentConfirm value={pending.value} onResolve={onResolve} />}

      <ComposerPrimitive.Root className="flex items-end gap-2 border-t border-border p-3">
        <ComposerPrimitive.Input
          rows={1}
          autoFocus
          placeholder="Escribí tu consulta…"
          className="flex-1 resize-none rounded-md border border-border bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        />
        <ComposerPrimitive.Send asChild>
          <Button size="icon">
            <SendHorizonal className="h-4 w-4" />
          </Button>
        </ComposerPrimitive.Send>
      </ComposerPrimitive.Root>
    </ThreadPrimitive.Root>
  );
}
