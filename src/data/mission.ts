import type { MissionPhase, MissionProfile } from "../types/mission";

export const missionProfile: MissionProfile = {
  missionName: "Artemis II",
  tagline: "An editorial mission-following experience grounded in NASA’s current mission updates.",
  vehicleName: "Orion",
  crewNames: ["Reid Wiseman", "Victor Glover", "Christina Koch", "Jeremy Hansen"],
  totalDurationHours: 240,
  disclaimer:
    "This is an unofficial educational companion app. Current status cards auto-refresh from official NASA mission updates. The 3D trajectory remains an editorial visualization, not an official navigation display.",
  liveDataLabel: "Auto-refreshing NASA mission updates",
  launchTimeUtc: "2026-04-01T22:24:00Z",
  splashdownTimeUtc: "2026-04-11T00:06:00Z",
  officialTrackerUrl: "https://www.nasa.gov/trackartemis",
  officialMissionUrl: "https://www.nasa.gov/artemis-ii",
  officialAgendaUrl: "https://www.nasa.gov/missions/artemis/nasas-artemis-ii-moon-mission-daily-agenda/",
};

export const missionPhases: MissionPhase[] = [
  {
    id: "launch",
    title: "Launch",
    startAtUtc: "2026-04-01T22:24:00Z",
    endAtUtc: "2026-04-01T23:15:00Z",
    dateLabel: "Apr 1, 2026",
    durationLabel: "Official launch window",
    summary:
      "SLS lifts Orion from Kennedy Space Center and sends the crew into their first minutes of spaceflight.",
    plainLanguageExplanation:
      "This is the explosive start: the rocket does the hardest physical work of the mission by getting the crew off Earth and into space safely.",
    statusHeadline: "Artemis II has cleared the pad and entered the opening stage of its lunar mission.",
    milestoneLabel: "Early Earth orbit operations",
    keyEvents: [
      "Booster ignition and liftoff",
      "Booster separation",
      "Core stage cutoff",
      "Initial Orion mission operations begin",
    ],
    whyItMatters:
      "Launch is the highest-energy, highest-stakes part of the mission. Everything afterward depends on a clean ascent.",
    keyStats: [
      { label: "Launch site", value: "Launch Complex 39B" },
      { label: "Vehicle", value: "SLS + Orion" },
      { label: "Crew size", value: "4" },
    ],
    crewContext: {
      crewActivity:
        "The astronauts are strapped in, reading ascent callouts, and tracking staging events while mission control confirms the vehicle is healthy.",
      windowView:
        "The sky transitions rapidly from bright blue to black as the horizon curves and Earth begins to fall away.",
      operationalFocus:
        "Ride out ascent, pass major staging milestones, and transition Orion into its first post-launch checkouts.",
      historicalNote:
        "This is NASA’s first crewed Artemis launch and the first time humans have begun a lunar-flyby mission since Apollo.",
    },
    visualState: {
      startPosition: [-16.4, -1.8, 0],
      endPosition: [-13.6, 1.6, 0.8],
      startDistanceFromEarthKm: 0,
      endDistanceFromEarthKm: 220,
      startSpeedKph: 0,
      endSpeedKph: 28000,
      arcHeight: 2,
      cameraFocus: "earth",
      trajectoryLabel: "Climbing away from Earth",
    },
  },
  {
    id: "earth-orbit",
    title: "Earth Orbit Checkout",
    startAtUtc: "2026-04-01T23:15:00Z",
    endAtUtc: "2026-04-02T23:00:00Z",
    dateLabel: "Apr 1-2, 2026",
    durationLabel: "Planned mission operations",
    summary:
      "After launch, Orion and the crew work through early checkouts before the major burn that commits the mission to the Moon.",
    plainLanguageExplanation:
      "The crew is already in space, but this period is about verifying the spacecraft and preparing for the maneuver that sends Orion beyond Earth orbit.",
    statusHeadline: "Mission control and the crew are verifying systems before departure deeper into cislunar space.",
    milestoneLabel: "Translunar injection burn",
    keyEvents: [
      "Post-launch spacecraft checkout",
      "Crew settling into orbital operations",
      "Navigation verification",
      "Preparation for the Moon-bound burn",
    ],
    whyItMatters:
      "This is the handoff from launch survival to mission execution. Orion has to be fully healthy before leaving Earth behind.",
    keyStats: [
      { label: "Primary task", value: "System verification" },
      { label: "Crew mode", value: "Transition to deep-space ops" },
      { label: "Mission tone", value: "Controlled and methodical" },
    ],
    crewContext: {
      crewActivity:
        "The crew transitions from ascent mode into spacecraft operations, configuring displays, checking life support, and confirming communications loops.",
      windowView:
        "Earth still fills the view, with bright weather systems and a fast sunrise-sunset rhythm below.",
      operationalFocus:
        "Make sure Orion, the crew, and mission control are all ready for the burn that starts the journey to the Moon.",
      historicalNote:
        "This quieter period is where a dramatic launch becomes a real expedition with a crew living and working inside the spacecraft.",
    },
    visualState: {
      startPosition: [-13.6, 1.6, 0.8],
      endPosition: [-8.4, 3.3, 0.4],
      startDistanceFromEarthKm: 220,
      endDistanceFromEarthKm: 380,
      startSpeedKph: 28000,
      endSpeedKph: 27600,
      arcHeight: 3.2,
      cameraFocus: "earth",
      trajectoryLabel: "High Earth orbit and departure prep",
    },
  },
  {
    id: "translunar-injection",
    title: "Translunar Injection",
    startAtUtc: "2026-04-02T23:00:00Z",
    endAtUtc: "2026-04-03T01:00:00Z",
    dateLabel: "Apr 2, 2026",
    durationLabel: "Confirmed major burn",
    summary:
      "Orion’s main engine burn reshapes the trajectory from Earth-focused operations into a Moon-bound path.",
    plainLanguageExplanation:
      "This is the moment Artemis II truly leaves Earth orbit. The spacecraft fires its engine to stop circling Earth and head toward the Moon instead.",
    statusHeadline: "Orion has completed the major burn that put the crew on a lunar trajectory.",
    milestoneLabel: "Outbound coast",
    keyEvents: [
      "Main engine firing",
      "Trajectory confirmation after cutoff",
      "Crew secures the cabin",
      "Mission transitions to deep-space cruise",
    ],
    whyItMatters:
      "Translunar injection is the commit point. After this burn, Artemis II is no longer just in space, it is on a mission around the Moon.",
    keyStats: [
      { label: "Mission effect", value: "Leaves Earth orbit" },
      { label: "Burn type", value: "Departure burn" },
      { label: "Historical weight", value: "First crewed lunar departure since Apollo" },
    ],
    crewContext: {
      crewActivity:
        "The astronauts monitor engine performance, verify the burn was clean, and confirm Orion has the right energy for the Moon-bound coast.",
      windowView:
        "Earth begins to shrink from a surrounding presence into a world hanging behind the crew.",
      operationalFocus:
        "Lock in the correct departure path so later correction burns stay small and the lunar flyby remains on target.",
      historicalNote:
        "This is one of the defining technical moments of the mission because it turns launch success into deep-space progress.",
    },
    visualState: {
      startPosition: [-8.4, 3.3, 0.4],
      endPosition: [0.5, 6.2, -0.4],
      startDistanceFromEarthKm: 380,
      endDistanceFromEarthKm: 25000,
      startSpeedKph: 27600,
      endSpeedKph: 39800,
      arcHeight: 4.8,
      cameraFocus: "midway",
      trajectoryLabel: "Breaking free toward the Moon",
    },
  },
  {
    id: "outbound-coast",
    title: "Outbound Coast",
    startAtUtc: "2026-04-03T01:00:00Z",
    endAtUtc: "2026-04-06T16:45:00Z",
    dateLabel: "Apr 3-6, 2026",
    durationLabel: "Active mission phase now",
    summary:
      "Orion is crossing cislunar space while the crew settles into deep-space operations and prepares for the lunar flyby.",
    plainLanguageExplanation:
      "This is the long trip out. The spacecraft is cruising between Earth and the Moon while the crew works, rests, exercises, and gets ready for the closest visual moments of the mission.",
    statusHeadline: "The crew is in deep-space cruise, refining Orion’s path and preparing for lunar observation.",
    milestoneLabel: "Lunar flyby coverage begins",
    keyEvents: [
      "Outbound trajectory monitoring",
      "Cabin preparation for lunar observations",
      "Medical and exercise demonstrations",
      "Testing emergency communications in deep space",
    ],
    whyItMatters:
      "Outbound coast is where Artemis II becomes a lived human mission rather than a launch event. It is also where the crew prepares for the Moon’s most dramatic pass.",
    keyStats: [
      { label: "Current mode", value: "Deep-space operations" },
      { label: "Crew rhythm", value: "Work, rest, observe" },
      { label: "Latest official focus", value: "Lunar flyby preparation" },
    ],
    crewContext: {
      crewActivity:
        "The crew alternates between spacecraft operations, exercise, medical demonstrations, imaging prep, and cabin configuration for the Moon flyby.",
      windowView:
        "Earth keeps shrinking into a bright marble while the Moon grows from a distant light into a textured destination.",
      operationalFocus:
        "Stay on the correct trajectory, keep Orion healthy, and be fully ready for the timing and geometry of the lunar flyby.",
      historicalNote:
        "For many people, this is the emotional center of the mission because it is where humans are visibly returning to deep space.",
    },
    visualState: {
      startPosition: [0.5, 6.2, -0.4],
      endPosition: [17.8, 8.2, -2.1],
      startDistanceFromEarthKm: 25000,
      endDistanceFromEarthKm: 362000,
      startSpeedKph: 39800,
      endSpeedKph: 5400,
      arcHeight: 6.5,
      cameraFocus: "midway",
      trajectoryLabel: "Outbound cruise across cislunar space",
    },
  },
  {
    id: "lunar-flyby",
    title: "Lunar Flyby",
    startAtUtc: "2026-04-06T16:45:00Z",
    endAtUtc: "2026-04-07T02:39:00Z",
    dateLabel: "Apr 6, 2026",
    durationLabel: "Official flyby window",
    summary:
      "Orion loops around the Moon, giving the crew their closest look while lunar gravity redirects the spacecraft toward Earth.",
    plainLanguageExplanation:
      "The spacecraft does not land. It swings around the Moon closely enough to gather observations and let lunar gravity bend the route back home.",
    statusHeadline: "Orion is sweeping around the Moon and trading outbound momentum for a return path to Earth.",
    milestoneLabel: "Return coast",
    keyEvents: [
      "Lunar observation period",
      "Crew records imagery and observations",
      "Communications loss behind the Moon",
      "Return trajectory takes shape",
    ],
    whyItMatters:
      "This is the mission’s signature moment: the crewed return to the Moon’s neighborhood and the visual proof that Artemis can safely carry people around it.",
    keyStats: [
      { label: "Official coverage", value: "NASA+ lunar flyby" },
      { label: "Visual priority", value: "Farside observations" },
      { label: "Navigation effect", value: "Gravity redirect" },
    ],
    crewContext: {
      crewActivity:
        "The astronauts focus on observation assignments, photography, and time-critical procedures while mission control tracks the flyby geometry closely.",
      windowView:
        "The lunar surface fills the windows with crater rims, long shadows, and a sudden sense of scale, while Earth may shrink to a distant blue point.",
      operationalFocus:
        "Capture the best science and visual observations while making sure the flyby geometry cleanly sets up the trip home.",
      historicalNote:
        "This is the image-making moment of Artemis II and the point most observers will remember years from now.",
    },
    visualState: {
      startPosition: [17.8, 8.2, -2.1],
      endPosition: [25.2, 2.6, -4.6],
      startDistanceFromEarthKm: 362000,
      endDistanceFromEarthKm: 390000,
      startSpeedKph: 5400,
      endSpeedKph: 8600,
      arcHeight: 7.8,
      cameraFocus: "moon",
      trajectoryLabel: "Looping around the Moon",
    },
  },
  {
    id: "return-coast",
    title: "Return Coast",
    startAtUtc: "2026-04-07T02:39:00Z",
    endAtUtc: "2026-04-10T22:30:00Z",
    dateLabel: "Apr 7-10, 2026",
    durationLabel: "Planned return leg",
    summary:
      "Orion leaves lunar space behind and begins the long inbound crossing back toward Earth.",
    plainLanguageExplanation:
      "This is the ride home. The spectacular part around the Moon is over, but the crew still has to keep Orion healthy and line up the exact conditions needed for reentry.",
    statusHeadline: "The spacecraft is inbound to Earth while the crew and mission control prepare for entry and recovery.",
    milestoneLabel: "Reentry coverage begins",
    keyEvents: [
      "Return trajectory monitoring",
      "Crew communications events",
      "Cabin maintenance and exercise",
      "Entry preparation procedures",
    ],
    whyItMatters:
      "Return coast is where the mission proves it can sustain discipline after the headlines fade. Safe reentry depends on this long, careful setup.",
    keyStats: [
      { label: "Mission mode", value: "Inbound cruise" },
      { label: "Crew mindset", value: "Steady discipline" },
      { label: "Big next event", value: "High-speed reentry" },
    ],
    crewContext: {
      crewActivity:
        "The crew works through checklists, outreach events, routine health maintenance, and the gradual transition into entry preparations.",
      windowView:
        "Earth slowly brightens from a distant point into a recognizable world, getting larger each day.",
      operationalFocus:
        "Preserve the correct return trajectory and make sure the spacecraft and crew are ready for the harsh environment of reentry.",
      historicalNote:
        "Deep-space missions are won through consistency, and this is the stretch where that discipline matters most.",
    },
    visualState: {
      startPosition: [25.2, 2.6, -4.6],
      endPosition: [2.8, -8.4, 2.6],
      startDistanceFromEarthKm: 390000,
      endDistanceFromEarthKm: 12000,
      startSpeedKph: 8600,
      endSpeedKph: 36500,
      arcHeight: 5.9,
      cameraFocus: "return",
      trajectoryLabel: "Inbound cruise back to Earth",
    },
  },
  {
    id: "reentry",
    title: "Reentry & Splashdown",
    startAtUtc: "2026-04-10T22:30:00Z",
    endAtUtc: "2026-04-11T00:06:00Z",
    dateLabel: "Apr 10, 2026",
    durationLabel: "Scheduled Earth return",
    summary:
      "Orion hits the atmosphere at lunar-return speed, survives peak heating, then descends to a Pacific Ocean splashdown.",
    plainLanguageExplanation:
      "This is the dramatic finish: the capsule comes home extremely fast, rides through intense heat, and lands in the ocean for recovery.",
    statusHeadline: "Entry is underway as Orion transitions from deep-space spacecraft back to recovery target.",
    milestoneLabel: "Splashdown complete",
    keyEvents: [
      "Service module separation",
      "Atmospheric interface",
      "Peak heating",
      "Parachutes and Pacific splashdown",
    ],
    whyItMatters:
      "A lunar mission only counts as a success if the crew comes home safely. Reentry closes the loop on everything Artemis II is trying to prove.",
    keyStats: [
      { label: "Scheduled splashdown", value: "8:06 p.m. EDT" },
      { label: "Return environment", value: "Extreme heating" },
      { label: "Recovery mode", value: "Parachute ocean landing" },
    ],
    crewContext: {
      crewActivity:
        "The astronauts strap in again, monitor entry callouts, and prepare for gravity, parachute deployment, and ocean recovery.",
      windowView:
        "The outside view gives way to plasma glow and vibration until parachutes open and the ocean returns into sight.",
      operationalFocus:
        "Hold the correct entry angle, survive peak heating, deploy parachutes cleanly, and support the recovery teams waiting below.",
      historicalNote:
        "This is the moment the mission becomes tangible again to everyone on Earth: a spacecraft that flew around the Moon returning with its crew.",
    },
    visualState: {
      startPosition: [2.8, -8.4, 2.6],
      endPosition: [-16.2, -1.8, 0],
      startDistanceFromEarthKm: 12000,
      endDistanceFromEarthKm: 0,
      startSpeedKph: 36500,
      endSpeedKph: 0,
      arcHeight: 3,
      cameraFocus: "earth",
      trajectoryLabel: "Plunging back to Earth",
    },
  },
];
