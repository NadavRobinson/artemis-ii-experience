import { missionPhases } from "../data/mission";
import { officialFlybyRefinementSamples, officialTrackerSamples } from "../data/trajectory";
import type {
  MissionPhase,
  OfficialTrajectoryData,
  TrajectorySample,
  Vector3Tuple,
} from "../types/mission";

type RawTrackerSample = (typeof officialTrackerSamples)[number];
type RawFlybyRefinementSample = (typeof officialFlybyRefinementSamples)[number];

interface TrackerSample {
  timeMs: number;
  position: Vector3Tuple;
}

const PRELAUNCH_TRACKER_SAMPLES: Array<readonly [string, number, number]> = [
  ["2026-04-01T22:24:00.000Z", 0, 0],
  ["2026-04-01T22:31:00.000Z", 0.28, 0.04],
  ["2026-04-01T22:40:00.000Z", 0.76, 0.18],
  ["2026-04-01T22:51:00.000Z", 1.22, 0.58],
  ["2026-04-01T23:05:00.000Z", 1.1, 1.14],
  ["2026-04-01T23:22:00.000Z", 0.34, 1.48],
  ["2026-04-01T23:46:00.000Z", -0.62, 1.2],
  ["2026-04-02T00:18:00.000Z", -0.96, 0.34],
  ["2026-04-02T00:52:00.000Z", -0.46, -0.46],
  ["2026-04-02T01:24:00.000Z", 0.56, -0.7],
  ["2026-04-02T01:46:00.000Z", 1.28, -0.22],
];

const LANDING_TRACKER_SAMPLES: Array<readonly [string, number, number]> = [
  ["2026-04-11T00:00:00.000Z", 0.06, 0.12],
  ["2026-04-11T00:06:00.000Z", 0, 0],
];

function toTrackerSample([timestamp, x, z]: readonly [string, number, number]): TrackerSample {
  return {
    timeMs: Date.parse(timestamp),
    position: [x, 0, z],
  };
}

const officialSamples = officialTrackerSamples.map((sample) =>
  toTrackerSample(sample as RawTrackerSample),
);
const refinedFlybySamples = officialFlybyRefinementSamples.map((sample) =>
  toTrackerSample(sample as RawFlybyRefinementSample),
);

const FLYBY_WINDOW_START_MS = refinedFlybySamples[0].timeMs;
const FLYBY_WINDOW_END_MS = refinedFlybySamples[refinedFlybySamples.length - 1].timeMs;

export const missionTrackerSamples: TrackerSample[] = [
  ...PRELAUNCH_TRACKER_SAMPLES.map(toTrackerSample),
  ...officialSamples.filter(
    (sample) => sample.timeMs < FLYBY_WINDOW_START_MS || sample.timeMs > FLYBY_WINDOW_END_MS,
  ),
  ...refinedFlybySamples,
  ...LANDING_TRACKER_SAMPLES.map(toTrackerSample),
].sort((left, right) => left.timeMs - right.timeMs);

export const TRACKER_EARTH_POSITION: Vector3Tuple = [0, 0, 0];

function fitCircleCenter(
  first: readonly [string, number, number],
  second: readonly [string, number, number],
  third: readonly [string, number, number],
) {
  const ax = first[1];
  const az = first[2];
  const bx = second[1];
  const bz = second[2];
  const cx = third[1];
  const cz = third[2];
  const abx = bx - ax;
  const abz = bz - az;
  const acx = cx - ax;
  const acz = cz - az;
  const divisor = 2 * (abx * (cz - bz) - abz * (cx - bx));

  if (Math.abs(divisor) < 1e-6) {
    return undefined;
  }

  const abTerm = abx * (ax + bx) + abz * (az + bz);
  const acTerm = acx * (ax + cx) + acz * (az + cz);

  return {
    x: (acz * abTerm - abz * acTerm) / divisor,
    z: (abx * acTerm - acx * abTerm) / divisor,
  };
}

export const TRACKER_MOON_POSITION: Vector3Tuple = getTrackerMoonPosition();

function toTrackerSamples(samples: TrajectorySample[]) {
  return samples
    .map((sample) => ({
      timeMs: Date.parse(sample.timestamp),
      position: sample.position,
    }))
    .filter((sample) => Number.isFinite(sample.timeMs))
    .sort((left, right) => left.timeMs - right.timeMs);
}

export function getTrackerSamples(trajectoryData?: OfficialTrajectoryData) {
  if (!trajectoryData || trajectoryData.samples.length === 0) {
    return missionTrackerSamples;
  }

  const officialTrajectorySamples = toTrackerSamples(trajectoryData.samples);
  const officialStartMs = officialTrajectorySamples[0].timeMs;
  const officialEndMs = officialTrajectorySamples[officialTrajectorySamples.length - 1].timeMs;

  return [
    ...missionTrackerSamples.filter(
      (sample) => sample.timeMs < officialStartMs || sample.timeMs > officialEndMs,
    ),
    ...officialTrajectorySamples,
  ].sort((left, right) => left.timeMs - right.timeMs);
}

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

function lerp(start: number, end: number, progress: number) {
  return start + (end - start) * progress;
}

function lerpVector(start: Vector3Tuple, end: Vector3Tuple, progress: number): Vector3Tuple {
  return [
    lerp(start[0], end[0], progress),
    lerp(start[1], end[1], progress),
    lerp(start[2], end[2], progress),
  ];
}

function findSampleWindow(timeMs: number, samples: TrackerSample[]) {
  if (timeMs <= samples[0].timeMs) {
    return [samples[0], samples[0]] as const;
  }

  const lastSample = samples[samples.length - 1];
  if (timeMs >= lastSample.timeMs) {
    return [lastSample, lastSample] as const;
  }

  let low = 0;
  let high = samples.length - 1;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const sample = samples[mid];

    if (sample.timeMs === timeMs) {
      return [sample, sample] as const;
    }

    if (sample.timeMs < timeMs) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  return [samples[high], samples[low]] as const;
}

export function getMissionTrackerPosition(
  timeMs: number,
  trajectoryData?: OfficialTrajectoryData,
): Vector3Tuple {
  const samples = getTrackerSamples(trajectoryData);
  const [start, end] = findSampleWindow(timeMs, samples);

  if (start.timeMs === end.timeMs) {
    return start.position;
  }

  const progress = clamp01((timeMs - start.timeMs) / (end.timeMs - start.timeMs));
  return lerpVector(start.position, end.position, progress);
}

export function getPreviewTrackerPosition(phase: MissionPhase) {
  const startMs = Date.parse(phase.startAtUtc);
  const endMs = Date.parse(phase.endAtUtc);
  const previewMs = lerp(startMs, endMs, 0.58);

  return getMissionTrackerPosition(previewMs);
}

export function getFullTrajectoryPoints(trajectoryData?: OfficialTrajectoryData) {
  return getTrackerSamples(trajectoryData).map((sample) => sample.position);
}

export function getPhaseTrajectoryPoints(phase: MissionPhase, trajectoryData?: OfficialTrajectoryData) {
  const startMs = Date.parse(phase.startAtUtc);
  const endMs = Date.parse(phase.endAtUtc);
  const samples = getTrackerSamples(trajectoryData);
  const points = [
    getMissionTrackerPosition(startMs, trajectoryData),
    ...samples
      .filter((sample) => sample.timeMs > startMs && sample.timeMs < endMs)
      .map((sample) => sample.position),
    getMissionTrackerPosition(endMs, trajectoryData),
  ];

  if (points.length < 3) {
    points.splice(1, 0, getPreviewTrackerPosition(phase));
  }

  return points;
}

export function getPhaseAnchorPosition(
  phaseId: string,
  edge: "start" | "end",
  trajectoryData?: OfficialTrajectoryData,
) {
  const phase = missionPhases.find((candidate) => candidate.id === phaseId);
  if (!phase) {
    return TRACKER_EARTH_POSITION;
  }

  return getMissionTrackerPosition(
    Date.parse(edge === "start" ? phase.startAtUtc : phase.endAtUtc),
    trajectoryData,
  );
}

export function getTrackerMoonPosition(trajectoryData?: OfficialTrajectoryData) {
  const samples = getTrackerSamples(trajectoryData);
  const closestApproachIndex = samples.reduce(
    (bestIndex, sample, index, collection) =>
      sample.position[0] > collection[bestIndex].position[0] ? index : bestIndex,
    0,
  );
  const fitCenters = [
    fitCircleCenter(
      [
        "",
        samples[Math.max(0, closestApproachIndex - 4)].position[0],
        samples[Math.max(0, closestApproachIndex - 4)].position[2],
      ],
      [
        "",
        samples[Math.min(samples.length - 1, closestApproachIndex + 6)].position[0],
        samples[Math.min(samples.length - 1, closestApproachIndex + 6)].position[2],
      ],
      [
        "",
        samples[Math.min(samples.length - 1, closestApproachIndex + 16)].position[0],
        samples[Math.min(samples.length - 1, closestApproachIndex + 16)].position[2],
      ],
    ),
    fitCircleCenter(
      [
        "",
        samples[Math.max(0, closestApproachIndex - 2)].position[0],
        samples[Math.max(0, closestApproachIndex - 2)].position[2],
      ],
      [
        "",
        samples[Math.min(samples.length - 1, closestApproachIndex + 8)].position[0],
        samples[Math.min(samples.length - 1, closestApproachIndex + 8)].position[2],
      ],
      [
        "",
        samples[Math.min(samples.length - 1, closestApproachIndex + 18)].position[0],
        samples[Math.min(samples.length - 1, closestApproachIndex + 18)].position[2],
      ],
    ),
  ].filter((value): value is NonNullable<typeof value> => value !== undefined);

  const meanCenter = fitCenters.reduce(
    (total, center) => ({
      x: total.x + center.x,
      z: total.z + center.z,
    }),
    { x: 0, z: 0 },
  );

  if (fitCenters.length === 0) {
    const closestApproach = samples[closestApproachIndex].position;
    return [closestApproach[0] - 1.1, 0, closestApproach[2] - 0.05] as Vector3Tuple;
  }

  return [meanCenter.x / fitCenters.length, 0, meanCenter.z / fitCenters.length] as Vector3Tuple;
}
