import { FormEvent, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, Eye, Flag, SendHorizonal, Sparkles, Users } from "lucide-react";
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
  const quickActions = useMemo(
    () => [
      {
        id: "recap",
        icon: Sparkles,
        title: "What Changed",
        description: "Fast recap of the live moment",
        prompt: `What just changed in ${currentPhase.title}?`,
        className:
          "border-cyan-300/20 bg-cyan-300/[0.08] text-cyan-50 hover:bg-cyan-300/[0.14]",
      },
      {
        id: "meaning",
        icon: Flag,
        title: "Why It Matters",
        description: "Why this phase matters to the mission",
        prompt: `Why does ${phaseContext.title} matter?`,
        className: "border-white/10 bg-white/[0.05] text-slate-100 hover:bg-white/[0.1]",
      },
      {
        id: "crew",
        icon: Users,
        title: "Crew Focus",
        description: "What the astronauts are likely doing",
        prompt: "What is the crew likely doing right now?",
        className: "border-white/10 bg-white/[0.05] text-slate-100 hover:bg-white/[0.1]",
      },
      {
        id: "window",
        icon: Eye,
        title: "Window View",
        description: "What they may be seeing right now",
        prompt: "What can the crew probably see out the window right now?",
        className: "border-white/10 bg-white/[0.05] text-slate-100 hover:bg-white/[0.1]",
      },
    ],
    [currentPhase.title, phaseContext.title],
  );

  useEffect(() => {
    setMessages((current) => {
      const missionUpdateId = `phase-${currentPhase.id}`;
      const updateLine = latestUpdate ? ` Latest NASA post: ${latestUpdate.title}.` : "";
      const missionUpdateContent = `Mission update: ${buildPhaseRecap(currentPhase)}${updateLine}`;
      const existingIndex = current.findIndex((message) => message.id === missionUpdateId);

      if (existingIndex >= 0) {
        if (current[existingIndex].content === missionUpdateContent) {
          return current;
        }

        const next = [...current];
        next[existingIndex] = {
          ...next[existingIndex],
          content: missionUpdateContent,
        };
        return next;
      }

      return [
        ...current,
        {
          id: missionUpdateId,
          role: "assistant",
          content: missionUpdateContent,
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

      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        {quickActions.map((action) => {
          const Icon = action.icon;

          return (
            <button
              key={action.id}
              type="button"
              onClick={() => {
                void pushExchange(action.prompt);
              }}
              disabled={isLoading}
              className={`rounded-[20px] border px-4 py-3 text-left transition ${action.className}`}
            >
              <div className="flex items-start gap-3">
                <span className="mt-0.5 rounded-full border border-white/10 bg-slate-950/40 p-2">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="block">
                  <span className="block text-sm font-semibold">{action.title}</span>
                  <span className="mt-1 block text-xs text-slate-300">{action.description}</span>
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => {
          void pushExchange("Explain this phase like I'm new to spaceflight.");
        }}
        disabled={isLoading}
        className="mb-4 inline-flex items-center gap-2 self-start rounded-full bg-gradient-to-r from-cyan-300 to-violet-300 px-4 py-2 text-sm font-semibold text-slate-950"
      >
        <Sparkles className="h-4 w-4" />
        Explain It Simply
      </button>

      <div className="glass-panel flex-1 overflow-hidden rounded-[24px] border-white/[0.08] bg-slate-950/50 p-4">
        <div className="mb-3 flex items-center justify-between gap-3 text-sm text-slate-300">
          <div className="flex items-center gap-2">
            <Bot className="h-4 w-4 text-cyan-200" />
            Explaining from the {phaseContext.title} phase context
          </div>
          <div className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-slate-300">
            Live phase: {currentPhase.title}
          </div>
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
                className={`max-w-[92%] rounded-2xl px-4 py-3 text-sm leading-6 ${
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
