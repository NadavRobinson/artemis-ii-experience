import { motion } from "framer-motion";
import { missionPhases } from "../data/mission";
import type { MissionPhase } from "../types/mission";
import { SectionHeader } from "./SectionHeader";

interface MissionTimelineProps {
  currentPhaseId: string;
  focusedPhaseId: string;
  onSelectPhase: (phase: MissionPhase) => void;
  onReturnToLive: () => void;
  followLive: boolean;
}

export function MissionTimeline({
  currentPhaseId,
  focusedPhaseId,
  onSelectPhase,
  onReturnToLive,
  followLive,
}: MissionTimelineProps) {
  return (
    <section className="section-shell">
      <SectionHeader
        eyebrow="Mission Timeline"
        title="An official mission schedule with an editable point of view"
        description="The timeline now follows NASA’s published Artemis II mission agenda. Select any phase to preview it in the editorial trajectory and explainer panels."
      />

      <div className="mb-5 flex flex-wrap items-center gap-3">
        {!followLive && (
          <button
            type="button"
            onClick={onReturnToLive}
            className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-300/[0.16]"
          >
            Return trajectory view to live phase
          </button>
        )}
        <p className="text-sm text-slate-400">
          Current live highlight:{" "}
          <span className="text-slate-100">
            {missionPhases.find((phase) => phase.id === currentPhaseId)?.title}
          </span>
        </p>
      </div>

      <div className="relative">
        <div className="timeline-rail absolute left-6 right-6 top-8 hidden h-px md:block" />
        <div className="grid gap-4 md:grid-cols-7">
          {missionPhases.map((phase, index) => {
            const isCurrent = phase.id === currentPhaseId;
            const isFocused = phase.id === focusedPhaseId;

            return (
              <motion.button
                type="button"
                key={phase.id}
                onClick={() => onSelectPhase(phase)}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: index * 0.03 }}
                className={`relative rounded-[24px] border p-4 text-left transition ${
                  isFocused
                    ? "border-cyan-300/[0.35] bg-cyan-300/10 shadow-halo"
                    : "border-white/10 bg-white/[0.03] hover:bg-white/[0.06]"
                }`}
              >
                <div className="mb-3 flex items-center gap-3">
                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                      isCurrent
                        ? "border-cyan-200 bg-cyan-200 shadow-halo"
                        : "border-white/20 bg-white/5"
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isCurrent ? "bg-slate-950" : "bg-slate-400"
                      }`}
                    />
                  </span>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400">
                    Phase {index + 1}
                  </p>
                </div>

                <h3 className="text-lg font-semibold text-white">{phase.title}</h3>
                <p className="mt-2 text-xs uppercase tracking-[0.18em] text-cyan-100/80">
                  {phase.dateLabel}
                </p>
                <p className="mt-2 text-sm text-slate-300">{phase.summary}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-full border border-white/[0.08] bg-slate-950/50 px-2.5 py-1 text-xs text-slate-300">
                    {phase.durationLabel}
                  </span>
                  {isCurrent && (
                    <span className="rounded-full border border-cyan-300/[0.15] bg-cyan-300/10 px-2.5 py-1 text-xs text-cyan-100">
                      Live now
                    </span>
                  )}
                </div>
                <ul className="mt-4 space-y-2 text-sm text-slate-400">
                  {phase.keyEvents.slice(0, 2).map((event) => (
                    <li key={event}>• {event}</li>
                  ))}
                </ul>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
