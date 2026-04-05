import { motion } from "framer-motion";
import { Eye, Flag, Users, Workflow } from "lucide-react";
import type { MissionPhase } from "../types/mission";
import { SectionHeader } from "./SectionHeader";

interface PhaseSpotlightProps {
  phase: MissionPhase;
  live: boolean;
}

export function PhaseSpotlight({ phase, live }: PhaseSpotlightProps) {
  const cards = [
    {
      icon: Users,
      title: "What the crew is likely doing",
      body: phase.crewContext.crewActivity,
    },
    {
      icon: Eye,
      title: "What they may see",
      body: phase.crewContext.windowView,
    },
    {
      icon: Workflow,
      title: "Operational focus",
      body: phase.crewContext.operationalFocus,
    },
    {
      icon: Flag,
      title: "Why it matters",
      body: phase.crewContext.historicalNote,
    },
  ];

  return (
    <section className="section-shell">
      <SectionHeader
        eyebrow="Crew + Storytelling"
        title={live ? "Current phase spotlight" : `Previewing ${phase.title}`}
        description="Every phase includes human context, window-view storytelling, and plain-language framing so the mission feels lived-in rather than abstract."
      />

      <motion.div
        key={phase.id}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="rounded-[24px] border border-white/10 bg-white/[0.03] p-5"
      >
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-xs uppercase tracking-[0.18em] text-slate-300">
            {live ? "Following live phase" : "Manual phase preview"}
          </span>
          <span className="rounded-full border border-cyan-300/[0.15] bg-cyan-300/10 px-3 py-1 text-xs uppercase tracking-[0.18em] text-cyan-100">
            {phase.durationLabel}
          </span>
        </div>

        <h3 className="mt-4 text-3xl font-semibold text-white">{phase.title}</h3>
        <p className="mt-3 max-w-3xl text-base text-slate-300">{phase.summary}</p>
        <p className="mt-4 text-sm text-slate-200">{phase.whyItMatters}</p>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {cards.map(({ icon: Icon, title, body }) => (
            <div key={title} className="stat-card">
              <div className="flex items-center gap-3">
                <div className="rounded-xl border border-white/10 bg-white/[0.06] p-2 text-cyan-200">
                  <Icon className="h-4 w-4" />
                </div>
                <p className="text-sm font-semibold text-white">{title}</p>
              </div>
              <p className="mt-3 text-sm text-slate-300">{body}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
