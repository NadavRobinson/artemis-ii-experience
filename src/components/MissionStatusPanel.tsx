import { motion } from "framer-motion";
import { CalendarClock, Milestone, Radio, TimerReset, Waves } from "lucide-react";
import {
  formatAbsoluteDate,
  formatDistance,
  formatMilestoneCountdown,
  formatMissionClock,
} from "../lib/format";
import type { MissionState } from "../types/mission";
import { SectionHeader } from "./SectionHeader";

interface MissionStatusPanelProps {
  mission: MissionState;
}

export function MissionStatusPanel({ mission }: MissionStatusPanelProps) {
  const stats = [
    {
      icon: TimerReset,
      label: "Elapsed mission time",
      value: formatMissionClock(mission.elapsedMs),
    },
    {
      icon: Waves,
      label: "Latest published distance",
      value:
        mission.metrics?.distanceFromEarthKm !== undefined
          ? formatDistance(mission.metrics.distanceFromEarthKm)
          : "Unavailable in current post",
    },
    {
      icon: Radio,
      label: "Latest official update",
      value: mission.latestUpdate
        ? formatAbsoluteDate(mission.latestUpdate.publishedAt)
        : "Waiting for feed",
    },
    {
      icon: Milestone,
      label: "Next milestone",
      value: `${mission.nextMilestone.title} in ${formatMilestoneCountdown(mission.nextMilestone.timeUntilMs)}`,
    },
  ];

  return (
    <section className="section-shell">
      <SectionHeader
        eyebrow="Live Mission Context"
        title="What’s happening now"
        description="This panel now polls NASA’s official Artemis blog feed. Where NASA has not published direct telemetry values in the latest update, the app says so instead of inventing them."
      />

      <motion.div
        key={mission.currentPhase.id}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="rounded-[26px] border border-cyan-400/[0.15] bg-cyan-400/[0.06] p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="panel-title">Current phase</p>
            <h3 className="mt-2 text-3xl font-semibold text-white">{mission.currentPhase.title}</h3>
          </div>
          <span className="rounded-full border border-cyan-300/20 bg-cyan-300/[0.12] px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-100">
            NASA feed auto-refresh
          </span>
        </div>
        <p className="mt-4 max-w-3xl text-base text-slate-200">
          {mission.latestUpdate?.summary ?? mission.currentPhase.plainLanguageExplanation}
        </p>
        {mission.latestUpdate && (
          <a
            href={mission.latestUpdate.link}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-cyan-100 transition hover:text-white"
          >
            <CalendarClock className="h-4 w-4" />
            Read the current NASA update
          </a>
        )}
      </motion.div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {stats.map(({ icon: Icon, label, value }) => (
          <div key={label} className="stat-card flex items-start gap-3">
            <div className="rounded-xl border border-white/10 bg-white/5 p-2 text-cyan-200">
              <Icon className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-slate-400">{label}</p>
              <p className="mt-2 text-lg font-semibold text-white">{value}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
