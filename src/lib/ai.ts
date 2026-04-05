import type { MissionPhase, OfficialUpdate } from "../types/mission";

interface ExplainMissionRequest {
  question: string;
  currentPhase: MissionPhase;
  focusedPhase: MissionPhase;
  latestUpdate?: OfficialUpdate;
  recentUpdates: OfficialUpdate[];
}

interface ExplainMissionResponse {
  answer: string;
  model?: string;
}

export async function requestMissionExplanation(
  payload: ExplainMissionRequest,
): Promise<ExplainMissionResponse> {
  const response = await fetch("/api/explain", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.error || "AI request failed.");
  }

  return data;
}
