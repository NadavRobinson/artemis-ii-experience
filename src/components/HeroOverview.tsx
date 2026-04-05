import { motion } from "framer-motion";
import { ArrowDownRight, Orbit, Radio, Sparkles } from "lucide-react";
import { missionProfile } from "../data/mission";
import { formatAbsoluteDate, formatDistance, formatMissionClock } from "../lib/format";
import type { MissionState } from "../types/mission";

interface HeroOverviewProps {
  mission: MissionState;
}

export function HeroOverview({ mission }: HeroOverviewProps) {
  return (
    <section className="grid gap-6 xl:grid-cols-[1.2fr,0.8fr]">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="section-shell flex flex-col justify-between"
      >
        <div>
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200">
              Experience + Explain
            </span>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
              Unofficial editorial companion
            </span>
          </div>

          <h1 className="max-w-4xl text-5xl font-semibold leading-[0.95] text-white sm:text-6xl xl:text-7xl">
            Artemis II, with live context from NASA and plain language for everyone else.
          </h1>

          <p className="mt-6 max-w-3xl text-base text-slate-300 sm:text-lg">
            This experience now follows the active mission using official NASA updates,
            then layers on a cinematic timeline, readable trajectory context, and a
            beginner-friendly explainer.
          </p>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="stat-card">
            <p className="panel-title">Now In Focus</p>
            <p className="mt-3 text-2xl font-semibold text-white">{mission.currentPhase.title}</p>
            <p className="mt-2 text-sm text-slate-300">{mission.currentPhase.statusHeadline}</p>
          </div>
          <div className="stat-card">
            <p className="panel-title">Mission Clock</p>
            <p className="mt-3 text-2xl font-semibold text-white">
              {formatMissionClock(mission.elapsedMs)}
            </p>
            <p className="mt-2 text-sm text-slate-300">
              Based on NASA’s April 1, 2026 launch timeline.
            </p>
          </div>
          <div className="stat-card">
            <p className="panel-title">Crew</p>
            <p className="mt-3 text-lg font-semibold text-white">
              {missionProfile.crewNames.join(" · ")}
            </p>
            <p className="mt-2 text-sm text-slate-300">
              NASA astronauts Reid Wiseman, Victor Glover, Christina Koch, and CSA astronaut Jeremy Hansen.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href="#trajectory"
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-100"
          >
            Explore trajectory
            <ArrowDownRight className="h-4 w-4" />
          </a>
          <a
            href="#explainer"
            className="inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            Ask the AI guide
            <Sparkles className="h-4 w-4" />
          </a>
        </div>
      </motion.div>

      <motion.aside
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: "easeOut", delay: 0.08 }}
        className="section-shell"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="panel-title">Mission Overview</p>
            <p className="mt-3 text-3xl font-semibold text-white">{missionProfile.missionName}</p>
            <p className="mt-2 max-w-sm text-sm text-slate-300">{missionProfile.tagline}</p>
          </div>
          <div className="rounded-full border border-cyan-300/[0.15] bg-cyan-300/[0.08] p-3 text-cyan-200 shadow-halo">
            <Orbit className="h-6 w-6" />
          </div>
        </div>

        <div className="mt-8 space-y-4">
          <div className="stat-card">
            <div className="flex items-center gap-2">
              <Radio className="h-4 w-4 text-cyan-200" />
              <p className="panel-title">Latest Official NASA Update</p>
            </div>
            <p className="mt-3 text-xl font-semibold text-white">
              {mission.latestUpdate?.title ?? "Waiting for NASA feed"}
            </p>
            <p className="mt-2 text-sm text-slate-300">
              {mission.latestUpdate
                ? `${formatAbsoluteDate(mission.latestUpdate.publishedAt)} · ${mission.latestUpdate.source}`
                : "If the feed is unavailable, the app falls back to the official mission schedule."}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="stat-card">
              <p className="panel-title">Latest Published Distance</p>
              <p className="mt-2 text-xl font-semibold text-white">
                {mission.metrics?.distanceFromEarthKm !== undefined
                  ? formatDistance(mission.metrics.distanceFromEarthKm)
                  : "See NASA AROW"}
              </p>
              <p className="mt-2 text-sm text-slate-300">From the most recent NASA post that included a distance reading.</p>
            </div>
            <div className="stat-card">
              <p className="panel-title">Next Milestone</p>
              <p className="mt-2 text-xl font-semibold text-white">
                {mission.nextMilestone.title}
              </p>
              <p className="mt-2 text-sm text-slate-300">
                Scheduled from NASA’s published Artemis II mission agenda.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <a
            href={missionProfile.officialTrackerUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            Open NASA AROW tracker
          </a>
          <a
            href={missionProfile.officialMissionUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-cyan-300/[0.15] bg-cyan-300/10 px-4 py-2 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-300/[0.14]"
          >
            Official mission page
          </a>
        </div>

        <p className="mt-6 rounded-2xl border border-amber-400/[0.15] bg-amber-400/[0.08] px-4 py-3 text-sm text-amber-100/90">
          {missionProfile.disclaimer}
        </p>
      </motion.aside>
    </section>
  );
}
