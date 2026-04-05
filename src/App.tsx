import { Suspense, lazy, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ExplainerPanel } from "./components/ExplainerPanel";
import { HeroOverview } from "./components/HeroOverview";
import { MissionStatusPanel } from "./components/MissionStatusPanel";
import { MissionTimeline } from "./components/MissionTimeline";
import { PhaseSpotlight } from "./components/PhaseSpotlight";
import { missionPhases } from "./data/mission";
import { useMissionSimulation } from "./lib/simulation";

const TrajectoryScene = lazy(async () => {
  const module = await import("./components/TrajectoryScene");
  return { default: module.TrajectoryScene };
});

export default function App() {
  const mission = useMissionSimulation();
  const [followLive, setFollowLive] = useState(true);
  const [focusedPhaseId, setFocusedPhaseId] = useState(mission.currentPhase.id);

  useEffect(() => {
    if (followLive) {
      setFocusedPhaseId(mission.currentPhase.id);
    }
  }, [followLive, mission.currentPhase.id]);

  const focusedPhase =
    missionPhases.find((phase) => phase.id === focusedPhaseId) ?? mission.currentPhase;

  return (
    <div className="relative">
      <div className="pointer-events-none fixed inset-x-0 top-0 z-0 h-[40vh] bg-[radial-gradient(circle_at_top,rgba(125,211,252,0.14),transparent_48%)]" />

      <header className="relative z-10 border-b border-white/[0.06] bg-slate-950/25 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div>
            <p className="panel-title">Artemis II Experience</p>
            <p className="mt-1 text-sm text-slate-300">
              Story-driven mission following for non-experts
            </p>
          </div>
          <nav className="hidden gap-5 text-sm text-slate-300 md:flex">
            <a href="#trajectory" className="transition hover:text-white">
              Trajectory
            </a>
            <a href="#explainer" className="transition hover:text-white">
              AI explainer
            </a>
            <a href="#timeline" className="transition hover:text-white">
              Timeline
            </a>
          </nav>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="space-y-6 lg:space-y-8">
          <HeroOverview mission={mission} />

          <div className="grid gap-6 xl:grid-cols-[1.04fr,0.96fr]">
            <MissionStatusPanel mission={mission} />
            <ExplainerPanel
              currentPhase={mission.currentPhase}
              focusedPhase={focusedPhase}
              latestUpdate={mission.latestUpdate}
              recentUpdates={mission.recentUpdates}
            />
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.15fr,0.85fr]">
            <Suspense
              fallback={
                <section className="section-shell min-h-[620px]">
                  <p className="panel-title">Earth-Moon-Orion Visualization</p>
                  <div className="mt-6 h-[460px] rounded-[28px] border border-white/10 bg-slate-950/70" />
                </section>
              }
            >
              <TrajectoryScene
                currentPosition={mission.currentPosition}
                trajectoryData={mission.trajectoryData}
                focusedPhase={focusedPhase}
                followLive={followLive}
              />
            </Suspense>
            <PhaseSpotlight phase={focusedPhase} live={followLive} />
          </div>

          <div id="timeline">
            <MissionTimeline
              currentPhaseId={mission.currentPhase.id}
              focusedPhaseId={focusedPhase.id}
              followLive={followLive}
              onReturnToLive={() => setFollowLive(true)}
              onSelectPhase={(phase) => {
                setFocusedPhaseId(phase.id);
                setFollowLive(false);
              }}
            />
          </div>
        </div>
      </main>

      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.7, delay: 0.2 }}
        className="relative z-10 border-t border-white/[0.06] px-4 py-6 text-sm text-slate-400 sm:px-6 lg:px-8"
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <p>
            Unofficial Artemis II companion app. Current status content auto-refreshes from official NASA mission updates.
          </p>
          <p>Built with React, TypeScript, Tailwind CSS, Framer Motion, and Three.js.</p>
        </div>
      </motion.footer>
    </div>
  );
}
