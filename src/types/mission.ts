export type Vector3Tuple = [number, number, number];

export interface TrajectorySample {
  timestamp: string;
  position: Vector3Tuple;
}

export interface OfficialTrajectoryData {
  samples: TrajectorySample[];
  sourceUpdatedAt: string;
  sourceUrl: string;
}

export interface PhaseStat {
  label: string;
  value: string;
}

export interface CrewContext {
  crewActivity: string;
  windowView: string;
  operationalFocus: string;
  historicalNote: string;
}

export interface PhaseVisualState {
  startPosition: Vector3Tuple;
  endPosition: Vector3Tuple;
  startDistanceFromEarthKm: number;
  endDistanceFromEarthKm: number;
  startSpeedKph: number;
  endSpeedKph: number;
  arcHeight: number;
  cameraFocus: "earth" | "midway" | "moon" | "return";
  trajectoryLabel: string;
}

export interface MissionPhase {
  id: string;
  title: string;
  startAtUtc: string;
  endAtUtc: string;
  dateLabel: string;
  durationLabel: string;
  summary: string;
  plainLanguageExplanation: string;
  statusHeadline: string;
  milestoneLabel: string;
  keyEvents: string[];
  whyItMatters: string;
  keyStats: PhaseStat[];
  crewContext: CrewContext;
  visualState: PhaseVisualState;
}

export interface MissionProfile {
  missionName: string;
  tagline: string;
  vehicleName: string;
  crewNames: string[];
  totalDurationHours: number;
  disclaimer: string;
  liveDataLabel: string;
  launchTimeUtc: string;
  splashdownTimeUtc: string;
  officialTrackerUrl: string;
  officialMissionUrl: string;
  officialAgendaUrl: string;
}

export interface OfficialUpdate {
  title: string;
  link: string;
  publishedAt: string;
  summary: string;
  source: string;
}

export interface MissionMetricSnapshot {
  distanceFromEarthKm?: number;
  distanceFromMoonKm?: number;
  sourceTitle?: string;
  sourcePublishedAt?: string;
}

export interface MissionState {
  elapsedHours: number;
  elapsedMs: number;
  currentPhase: MissionPhase;
  phaseProgress: number;
  currentPosition: Vector3Tuple;
  trajectoryData?: OfficialTrajectoryData;
  nextMilestone: {
    title: string;
    timeUntilMs: number;
    scheduledAt: string;
  };
  latestUpdate?: OfficialUpdate;
  recentUpdates: OfficialUpdate[];
  metrics?: MissionMetricSnapshot;
  dataStatus: "live" | "fallback";
}
