import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ChefHat, Plus, SendHorizontal, Trash2 } from "lucide-react";
import { addMessage, createThread, deleteThread, ensureThread, useThreads } from "@/lib/chat-store";
import { getBotReply } from "@/lib/bot-reply";

const SUGGESTIONS = [
  "Tengo pollo, arroz y tomate, ¿qué cocino?",
  "Una cena rápida en 20 minutos",
  "Antojo de algo dulce sin horno",
  "Ideas vegetarianas para la semana",
];

export function ChatApp({ threadId }: { threadId: string }) {
  const threads = useThreads();
  const navigate = useNavigate();
  const thread = threads.find((t) => t.id === threadId);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => ensureThread(threadId), [threadId]);
  useEffect(() => inputRef.current?.focus(), [threadId, typing]);
  useEffect(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), [thread?.messages.length, typing]);

  async function send(text: string) {
    const clean = text.trim();
    if (!clean || typing) return;
    setInput("");
    addMessage(threadId, "user", clean);
    setTyping(true);
    const reply = await getBotReply(clean);
    addMessage(threadId, "assistant", reply);
    setTyping(false);
  }

  function newChat() {
    navigate({ to: "/chat/$threadId", params: { threadId: createThread() } });
  }

  function remove(id: string) {
    deleteThread(id);
    if (id === threadId) navigate({ to: "/" });
  }

  const messages = thread?.messages ?? [];

  return (
    <div className="flex h-screen bg-background text-foreground">
      <aside className="hidden w-72 shrink-0 flex-col border-r bg-sidebar md:flex">
        <div className="flex items-center gap-2 px-5 py-5">
          <span className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground">
            <ChefHat className="size-5" />
          </span>
          <span className="font-display text-2xl">Sazón</span>
        </div>
        <button
          onClick={newChat}
          className="mx-4 mb-4 flex items-center justify-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="size-4" /> Nueva conversación
        </button>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
          {threads.map((t) => (
            <div
              key={t.id}
              className={`group flex items-center rounded-lg ${t.id === threadId ? "bg-sidebar-accent" : "hover:bg-sidebar-accent/60"}`}
            >
              <Link
                to="/chat/$threadId"
                params={{ threadId: t.id }}
                className="min-w-0 flex-1 truncate px-3 py-2 text-sm"
              >
                {t.title}
              </Link>
              <button
                onClick={() => remove(t.id)}
                aria-label="Borrar conversación"
                className="mr-1 rounded p-1.5 text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
        </nav>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b px-4 py-3 md:hidden">
          <span className="font-display text-xl">Sazón</span>
          <button onClick={newChat} aria-label="Nueva conversación" className="rounded-full bg-primary p-2 text-primary-foreground">
            <Plus className="size-4" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-2xl px-4 py-8">
            {messages.length === 0 && !typing ? (
              <div className="pt-16 text-center">
                <span className="mx-auto grid size-16 place-items-center rounded-full bg-accent text-accent-foreground">
                  <ChefHat className="size-8" />
                </span>
                <h1 className="mt-5 font-display text-4xl">¿Qué cocinamos hoy?</h1>
                <p className="mt-2 text-muted-foreground">Cuéntame qué tienes en la nevera o qué se te antoja.</p>
                <div className="mt-8 grid gap-2 sm:grid-cols-2">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => send(s)}
                      className="rounded-xl border bg-card px-4 py-3 text-left text-sm hover:border-primary"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                {messages.map((m) =>
                  m.role === "user" ? (
                    <div key={m.id} className="flex justify-end">
                      <p className="max-w-[80%] whitespace-pre-wrap rounded-2xl rounded-br-sm bg-primary px-4 py-2.5 text-primary-foreground">
                        {m.text}
                      </p>
                    </div>
                  ) : (
                    <div key={m.id} className="flex gap-3">
                      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground">
                        <ChefHat className="size-4" />
                      </span>
                      <p className="whitespace-pre-wrap pt-1 leading-relaxed">{m.text}</p>
                    </div>
                  ),
                )}
                {typing && (
                  <div className="flex gap-3" aria-label="Escribiendo">
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground">
                      <ChefHat className="size-4" />
                    </span>
                    <span className="flex items-center gap-1 pt-1">
                      {[0, 150, 300].map((d) => (
                        <span key={d} className="size-2 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: `${d}ms` }} />
                      ))}
                    </span>
                  </div>
                )}
                <div ref={endRef} />
              </div>
            )}
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void send(input);
          }}
          className="mx-auto w-full max-w-2xl px-4 pb-6"
        >
          <div className="flex items-end gap-2 rounded-2xl border bg-card p-2 shadow-sm focus-within:border-primary">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void send(input);
                }
              }}
              rows={1}
              placeholder="Escribe tus ingredientes o antojo…"
              aria-label="Mensaje"
              className="max-h-40 flex-1 resize-none bg-transparent px-2 py-2 outline-hidden placeholder:text-muted-foreground"
            />
            <button
              type="submit"
              disabled={!input.trim() || typing}
              aria-label="Enviar"
              className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground disabled:opacity-40"
            >
              <SendHorizontal className="size-4" />
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
