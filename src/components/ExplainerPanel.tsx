import { FormEvent, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, SendHorizonal, Sparkles } from "lucide-react";
import { requestMissionExplanation } from "../lib/ai";
import { buildPhaseRecap, type ExplainerMessage } from "../lib/explainer";
import type { MissionPhase, OfficialUpdate } from "../types/mission";
import { SectionHeader } from "./SectionHeader";

interface ExplainerPanelProps {
  currentPhase: MissionPhase;
  focusedPhase: MissionPhase;
  latestUpdate?: OfficialUpdate;
  recentUpdates: OfficialUpdate[];
}

const SUGGESTIONS = [
  "What just happened?",
  "Why does this phase matter?",
  "What can the crew probably see?",
];

export function ExplainerPanel({
  currentPhase,
  focusedPhase,
  latestUpdate,
  recentUpdates,
}: ExplainerPanelProps) {
  const [messages, setMessages] = useState<ExplainerMessage[]>([
    {
      id: "intro",
      role: "assistant",
      content:
        "I explain Artemis II in plain English using the current mission phase and recent NASA updates.",
    },
  ]);
  const [draft, setDraft] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const phaseContext = useMemo(
    () => (focusedPhase.id === currentPhase.id ? currentPhase : focusedPhase),
    [currentPhase, focusedPhase],
  );

  useEffect(() => {
    setMessages((current) => {
      const last = current[current.length - 1];
      if (last?.id === `phase-${currentPhase.id}`) {
        return current;
      }

      const updateLine = latestUpdate ? ` Latest NASA post: ${latestUpdate.title}.` : "";

      return [
        ...current,
        {
          id: `phase-${currentPhase.id}`,
          role: "assistant",
          content: `Mission update: ${buildPhaseRecap(currentPhase)}${updateLine}`,
        },
      ];
    });
  }, [currentPhase, latestUpdate]);

  async function pushExchange(prompt: string) {
    const cleanPrompt = prompt.trim();
    if (!cleanPrompt) {
      return;
    }

    const userMessage: ExplainerMessage = {
      id: `user-${crypto.randomUUID()}`,
      role: "user",
      content: cleanPrompt,
    };

    setMessages((current) => [
      ...current,
      userMessage,
    ]);
    setDraft("");
    setIsLoading(true);

    try {
      const response = await requestMissionExplanation({
        question: cleanPrompt,
        currentPhase,
        focusedPhase: phaseContext,
        latestUpdate,
        recentUpdates,
      });

      setMessages((current) => [
        ...current,
        {
          id: `assistant-${crypto.randomUUID()}`,
          role: "assistant",
          content: response.answer,
        },
      ]);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown AI request error.";
      const friendlyMessage = message.toLowerCase().includes("timed out")
        ? "The AI explainer took too long to answer. Try a shorter question."
        : `The AI explainer is unavailable right now: ${message}`;

      setMessages((current) => [
        ...current,
        {
          id: `assistant-error-${crypto.randomUUID()}`,
          role: "assistant",
          content: friendlyMessage,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void pushExchange(draft);
  }

  return (
    <section id="explainer" className="section-shell flex h-full flex-col">
      <SectionHeader
        eyebrow="AI Explainer"
        title="A beginner-friendly mission guide"
        description="Short, plain-language answers grounded in the active mission phase and recent NASA updates."
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {SUGGESTIONS.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => {
              void pushExchange(suggestion);
            }}
            disabled={isLoading}
            className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 transition hover:bg-white/10"
          >
            {suggestion}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => {
          void pushExchange("What just happened?");
        }}
        disabled={isLoading}
        className="mb-4 inline-flex items-center gap-2 self-start rounded-full bg-gradient-to-r from-cyan-300 to-violet-300 px-4 py-2 text-sm font-semibold text-slate-950"
      >
        <Sparkles className="h-4 w-4" />
        What just happened?
      </button>

      <div className="glass-panel flex-1 overflow-hidden rounded-[24px] border-white/[0.08] bg-slate-950/50 p-4">
        <div className="mb-3 flex items-center gap-2 text-sm text-slate-300">
          <Bot className="h-4 w-4 text-cyan-200" />
          Explaining from the {phaseContext.title} phase context
        </div>

        <div className="max-h-[420px] space-y-3 overflow-y-auto pr-1">
          <AnimatePresence initial={false}>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className={`max-w-[92%] rounded-2xl px-4 py-3 text-sm ${
                  message.role === "assistant"
                    ? "border border-cyan-300/[0.12] bg-cyan-300/[0.08] text-slate-100"
                    : "ml-auto border border-white/10 bg-white/[0.08] text-white"
                }`}
              >
                {message.content}
              </motion.div>
            ))}
            {isLoading && (
              <motion.div
                key="loading"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="max-w-[92%] rounded-2xl border border-cyan-300/[0.12] bg-cyan-300/[0.08] px-4 py-3 text-sm text-slate-100"
              >
                Drafting a short explanation...
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex gap-3">
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Ask about the lunar flyby, the crew, or what Orion is doing."
          disabled={isLoading}
          className="flex-1 rounded-full border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-400 focus:border-cyan-300/40 focus:bg-white/[0.08]"
        />
        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.08] px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/[0.14]"
        >
          Send
          <SendHorizonal className="h-4 w-4" />
        </button>
      </form>
    </section>
  );
}
