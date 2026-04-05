import type { MissionPhase } from "../types/mission";

export interface ExplainerMessage {
  id: string;
  role: "assistant" | "user";
  content: string;
}

function buildWhyAnswer(phase: MissionPhase) {
  return `${phase.title} matters because ${phase.whyItMatters.charAt(0).toLowerCase()}${phase.whyItMatters.slice(1)}`;
}

function buildViewAnswer(phase: MissionPhase) {
  return `If you were looking out with the crew right now, you would likely see ${phase.crewContext.windowView.charAt(0).toLowerCase()}${phase.crewContext.windowView.slice(1)}`;
}

function buildCrewAnswer(phase: MissionPhase) {
  return `The crew is likely focused on ${phase.crewContext.crewActivity.charAt(0).toLowerCase()}${phase.crewContext.crewActivity.slice(1)}`;
}

export function buildPhaseRecap(phase: MissionPhase) {
  return `${phase.title}: ${phase.plainLanguageExplanation} The key thing that just happened is ${phase.statusHeadline.charAt(0).toLowerCase()}${phase.statusHeadline.slice(1)}`;
}

export function answerPrompt(input: string, phase: MissionPhase) {
  const normalized = input.toLowerCase();

  if (normalized.includes("translunar injection")) {
    return "Translunar injection is the engine burn that turns a spacecraft from an Earth orbiter into a Moon-bound traveler. It is the moment the mission truly leaves Earth behind.";
  }

  if (normalized.includes("slingshot") || normalized.includes("gravity")) {
    return "The Moon's gravity bends Orion's path. The spacecraft does not get a cartoon catapult boost, but the flyby reshapes its direction so it can head back toward Earth efficiently.";
  }

  if (normalized.includes("what happened") || normalized.includes("just happened")) {
    return buildPhaseRecap(phase);
  }

  if (normalized.includes("why")) {
    return buildWhyAnswer(phase);
  }

  if (normalized.includes("see") || normalized.includes("window") || normalized.includes("view")) {
    return buildViewAnswer(phase);
  }

  if (normalized.includes("crew") || normalized.includes("doing")) {
    return buildCrewAnswer(phase);
  }

  if (normalized.includes("speed")) {
    return "Spaceflight speed changes a lot as Orion climbs away from or falls back toward Earth. What matters most is whether the spacecraft is on the correct trajectory for the next milestone.";
  }

  return `${phase.plainLanguageExplanation} In practical terms, the crew is focused on ${phase.crewContext.operationalFocus.charAt(0).toLowerCase()}${phase.crewContext.operationalFocus.slice(1)}`;
}
