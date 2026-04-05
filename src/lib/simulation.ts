import { useEffect, useMemo, useState } from "react";
import { missionPhases, missionProfile } from "../data/mission";
import { fetchArtemisUpdates, fetchOfficialTrajectory } from "./nasa";
import { getMissionTrackerPosition, getPreviewTrackerPosition } from "./trajectory";
import type {
  MissionMetricSnapshot,
  MissionPhase,
  MissionState,
  OfficialTrajectoryData,
  OfficialUpdate,
} from "../types/mission";
import { clamp } from "./format";

const FALLBACK_POLL_MS = 60 * 1000;

function lerp(start: number, end: number, progress: number) {
  return start + (end - start) * progress;
}

function getPhaseBounds(phase: MissionPhase) {
  return {
    startMs: Date.parse(phase.startAtUtc),
    endMs: Date.parse(phase.endAtUtc),
  };
}

function findPhase(nowMs: number): MissionPhase {
  return (
    missionPhases.find((phase) => {
      const { startMs, endMs } = getPhaseBounds(phase);
      return nowMs >= startMs && nowMs < endMs;
    }) ?? missionPhases[missionPhases.length - 1]
  );
}

function parseMetricSnapshot(updates: OfficialUpdate[]): MissionMetricSnapshot | undefined {
  for (const update of updates) {
    const earthMatch = update.summary.match(
      /approximately\s+([\d,]+)\s+statute\s+miles\s+from Earth/i,
    );
    const moonMatch = update.summary.match(
      /(?:approaching the Moon at|from the Moon at)\s+([\d,]+)\s+statute\s+miles/i,
    );

    if (!earthMatch && !moonMatch) {
      continue;
    }

    const distanceFromEarthMi = earthMatch
      ? Number(earthMatch[1].replaceAll(",", ""))
      : undefined;
    const distanceFromMoonMi = moonMatch
      ? Number(moonMatch[1].replaceAll(",", ""))
      : undefined;

    return {
      distanceFromEarthKm:
        distanceFromEarthMi !== undefined ? Math.round(distanceFromEarthMi * 1.60934) : undefined,
      distanceFromMoonKm:
        distanceFromMoonMi !== undefined ? Math.round(distanceFromMoonMi * 1.60934) : undefined,
      sourceTitle: update.title,
      sourcePublishedAt: update.publishedAt,
    };
  }

  return undefined;
}

function computeState(
  nowMs: number,
  updates: OfficialUpdate[],
  trajectoryData?: OfficialTrajectoryData,
): MissionState {
  const launchMs = Date.parse(missionProfile.launchTimeUtc);
  const splashdownMs = Date.parse(missionProfile.splashdownTimeUtc);
  const elapsedMs = Math.max(0, nowMs - launchMs);
  const elapsedHours = elapsedMs / (60 * 60 * 1000);
  const currentPhase = findPhase(nowMs);
  const { startMs, endMs } = getPhaseBounds(currentPhase);
  const phaseProgress = clamp((nowMs - startMs) / Math.max(1, endMs - startMs));
  const metrics = parseMetricSnapshot(updates);

  const nextPhase = missionPhases.find((phase) => Date.parse(phase.startAtUtc) > nowMs);
  const nextMilestone = nextPhase
    ? {
        title: nextPhase.title,
        scheduledAt: nextPhase.startAtUtc,
        timeUntilMs: Math.max(0, Date.parse(nextPhase.startAtUtc) - nowMs),
      }
    : {
        title: "Splashdown complete",
        scheduledAt: missionProfile.splashdownTimeUtc,
        timeUntilMs: Math.max(0, splashdownMs - nowMs),
      };

  return {
    elapsedHours,
    elapsedMs,
    currentPhase,
    phaseProgress,
    currentPosition: getMissionTrackerPosition(nowMs, trajectoryData),
    trajectoryData,
    nextMilestone,
    latestUpdate: updates[0],
    recentUpdates: updates.slice(0, 4),
    metrics,
    dataStatus: updates.length > 0 ? "live" : "fallback",
  };
}

export function getPreviewState(phase: MissionPhase) {
  const previewProgress = 0.58;

  return {
    previewProgress,
    previewPosition: getPreviewTrackerPosition(phase),
    previewDistanceKm: lerp(
      phase.visualState.startDistanceFromEarthKm,
      phase.visualState.endDistanceFromEarthKm,
      previewProgress,
    ),
    previewSpeedKph: lerp(
      phase.visualState.startSpeedKph,
      phase.visualState.endSpeedKph,
      previewProgress,
    ),
  };
}

export function useMissionSimulation() {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [updates, setUpdates] = useState<OfficialUpdate[]>([]);
  const [trajectoryData, setTrajectoryData] = useState<OfficialTrajectoryData>();

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;

    async function loadData() {
      const [updatesResult, trajectoryResult] = await Promise.allSettled([
        fetchArtemisUpdates(),
        fetchOfficialTrajectory(),
      ]);

      if (!active) {
        return;
      }

      if (updatesResult.status === "fulfilled") {
        setUpdates(updatesResult.value);
      } else {
        console.error("Failed to load Artemis updates", updatesResult.reason);
      }

      if (trajectoryResult.status === "fulfilled") {
        setTrajectoryData(trajectoryResult.value);
      } else {
        console.error("Failed to load official Artemis trajectory", trajectoryResult.reason);
      }

      if (updatesResult.status === "fulfilled" && trajectoryResult.status === "fulfilled") {
        return;
      }

      if (updatesResult.status !== "fulfilled" && trajectoryResult.status !== "fulfilled") {
        console.error("Failed to load Artemis mission data", {
          updates: updatesResult.reason,
          trajectory: trajectoryResult.reason,
        });
      }
    }

    loadData();
    const poller = window.setInterval(loadData, FALLBACK_POLL_MS);

    return () => {
      active = false;
      window.clearInterval(poller);
    };
  }, []);

  return useMemo(
    () => computeState(nowMs, updates, trajectoryData),
    [nowMs, trajectoryData, updates],
  );
}
