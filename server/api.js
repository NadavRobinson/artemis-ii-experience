import zlib from "node:zlib";

const TRACK_ARTICLE_URL =
  "https://www.nasa.gov/missions/artemis/artemis-2/track-nasas-artemis-ii-mission-in-real-time/";
const TRAJECTORY_CACHE_MS = 5 * 60 * 1000;
const aiProvider = "groq";
const aiModel = process.env.GROQ_MODEL || "qwen/qwen3-32b";
const aiTimeoutMs = Math.max(10000, Number(process.env.AI_TIMEOUT_MS || 60000));
const groqApiUrl = process.env.GROQ_API_URL || "https://api.groq.com/openai/v1/chat/completions";
const groqApiKey = process.env.GROQ_API_KEY || "";

const trajectoryCache = {
  data: null,
  fetchedAt: 0,
  inFlight: null,
};

function normalizeDegrees(value) {
  return ((value % 360) + 360) % 360;
}

function getMoonAngle(dateMs) {
  const julianDate = dateMs / 86400000 + 2440587.5;
  const daysSinceJ2000 = julianDate - 2451545.0;
  const meanLongitude = normalizeDegrees(218.316 + 13.176396 * daysSinceJ2000);
  const meanAnomaly = normalizeDegrees(134.963 + 13.064993 * daysSinceJ2000);
  const longitude = meanLongitude + 6.289 * Math.sin((meanAnomaly * Math.PI) / 180);

  return (normalizeDegrees(longitude) * Math.PI) / 180;
}

function rotateIntoTrackerFrame(x, z, timeMs) {
  const angle = getMoonAngle(timeMs);
  const cos = Math.cos(-angle);
  const sin = Math.sin(-angle);

  return {
    x: x * cos - z * sin,
    z: x * sin + z * cos,
  };
}

function unzipFirstAscEntry(zipBuffer) {
  const endOfCentralDirectorySignature = 0x06054b50;
  const centralDirectorySignature = 0x02014b50;
  const localFileHeaderSignature = 0x04034b50;
  let endOfCentralDirectoryOffset = -1;

  for (let index = zipBuffer.length - 22; index >= 0; index -= 1) {
    if (zipBuffer.readUInt32LE(index) === endOfCentralDirectorySignature) {
      endOfCentralDirectoryOffset = index;
      break;
    }
  }

  if (endOfCentralDirectoryOffset === -1) {
    throw new Error("ZIP end-of-central-directory record was not found.");
  }

  const entryCount = zipBuffer.readUInt16LE(endOfCentralDirectoryOffset + 10);
  let centralDirectoryOffset = zipBuffer.readUInt32LE(endOfCentralDirectoryOffset + 16);

  for (let entryIndex = 0; entryIndex < entryCount; entryIndex += 1) {
    if (zipBuffer.readUInt32LE(centralDirectoryOffset) !== centralDirectorySignature) {
      throw new Error("ZIP central directory entry was malformed.");
    }

    const compressionMethod = zipBuffer.readUInt16LE(centralDirectoryOffset + 10);
    const compressedSize = zipBuffer.readUInt32LE(centralDirectoryOffset + 20);
    const uncompressedSize = zipBuffer.readUInt32LE(centralDirectoryOffset + 24);
    const fileNameLength = zipBuffer.readUInt16LE(centralDirectoryOffset + 28);
    const extraLength = zipBuffer.readUInt16LE(centralDirectoryOffset + 30);
    const fileCommentLength = zipBuffer.readUInt16LE(centralDirectoryOffset + 32);
    const localHeaderOffset = zipBuffer.readUInt32LE(centralDirectoryOffset + 42);
    const fileName = zipBuffer
      .subarray(centralDirectoryOffset + 46, centralDirectoryOffset + 46 + fileNameLength)
      .toString("utf8");

    centralDirectoryOffset += 46 + fileNameLength + extraLength + fileCommentLength;

    if (!fileName.toLowerCase().endsWith(".asc")) {
      continue;
    }

    if (zipBuffer.readUInt32LE(localHeaderOffset) !== localFileHeaderSignature) {
      throw new Error("ZIP local file header was malformed.");
    }

    const localNameLength = zipBuffer.readUInt16LE(localHeaderOffset + 26);
    const localExtraLength = zipBuffer.readUInt16LE(localHeaderOffset + 28);
    const dataStart = localHeaderOffset + 30 + localNameLength + localExtraLength;
    const compressedData = zipBuffer.subarray(dataStart, dataStart + compressedSize);

    if (compressionMethod === 0) {
      return compressedData.toString("utf8");
    }

    if (compressionMethod === 8) {
      const inflated = zlib.inflateRawSync(compressedData);

      if (inflated.length !== uncompressedSize) {
        throw new Error("ZIP inflate size did not match expected file size.");
      }

      return inflated.toString("utf8");
    }

    throw new Error(`Unsupported ZIP compression method: ${compressionMethod}`);
  }

  throw new Error("No .asc ephemeris entry was found in the ZIP.");
}

function parseOfficialEphemeris(ephemerisText, sourceUrl) {
  const creationDateMatch = ephemerisText.match(/^CREATION_DATE\s*=\s*(.+)$/m);
  const rawRows = ephemerisText
    .split(/\r?\n/)
    .filter((line) => /^\d{4}-\d{2}-\d{2}T/.test(line))
    .map((line) => {
      const [timestamp, rawX, , rawZ] = line.trim().split(/\s+/);
      const timeMs = Date.parse(`${timestamp}Z`);

      return {
        timestamp: `${timestamp}Z`,
        timeMs,
        x: Number(rawX),
        z: Number(rawZ),
      };
    })
    .filter((row) => Number.isFinite(row.timeMs) && Number.isFinite(row.x) && Number.isFinite(row.z));

  if (rawRows.length === 0) {
    throw new Error("No ephemeris rows were found in the official NASA file.");
  }

  const rotatedRows = rawRows.map((row) => ({
    ...row,
    ...rotateIntoTrackerFrame(row.x, row.z, row.timeMs),
  }));
  const maxX = Math.max(...rotatedRows.map((row) => row.x));
  const scale = 14.2 / maxX;
  const samples = rotatedRows.map((row) => ({
    timestamp: row.timestamp,
    position: [Number((row.x * scale).toFixed(3)), 0, Number((row.z * scale).toFixed(3))],
  }));

  return {
    samples,
    sourceUpdatedAt: creationDateMatch
      ? new Date(`${creationDateMatch[1].trim()}Z`).toISOString()
      : new Date().toISOString(),
    sourceUrl,
  };
}

async function fetchOfficialTrajectory() {
  const articleResponse = await fetch(TRACK_ARTICLE_URL, {
    headers: {
      "User-Agent": "Artemis-II-Experience/1.0",
      Accept: "text/html,application/xhtml+xml",
    },
  });

  if (!articleResponse.ok) {
    throw new Error(`NASA article request failed with ${articleResponse.status}.`);
  }

  const articleHtml = await articleResponse.text();
  const zipUrlMatch = articleHtml.match(
    /https:\/\/www\.nasa\.gov\/wp-content\/uploads\/[^"'\\s>]+?\.zip(?:\?[^"'\\s>]+)?/i,
  );

  if (!zipUrlMatch) {
    throw new Error("Could not find the Artemis II ephemeris ZIP URL on NASA's tracking page.");
  }

  const zipUrl = zipUrlMatch[0];
  const zipResponse = await fetch(zipUrl, {
    headers: {
      "User-Agent": "Artemis-II-Experience/1.0",
      Accept: "application/zip,application/octet-stream",
    },
  });

  if (!zipResponse.ok) {
    throw new Error(`NASA ephemeris ZIP request failed with ${zipResponse.status}.`);
  }

  const zipBuffer = Buffer.from(await zipResponse.arrayBuffer());
  const ephemerisText = unzipFirstAscEntry(zipBuffer);

  return parseOfficialEphemeris(ephemerisText, zipUrl);
}

async function getCachedOfficialTrajectory() {
  if (trajectoryCache.data && Date.now() - trajectoryCache.fetchedAt < TRAJECTORY_CACHE_MS) {
    return trajectoryCache.data;
  }

  if (trajectoryCache.inFlight) {
    return trajectoryCache.inFlight;
  }

  trajectoryCache.inFlight = fetchOfficialTrajectory()
    .then((data) => {
      trajectoryCache.data = data;
      trajectoryCache.fetchedAt = Date.now();
      trajectoryCache.inFlight = null;
      return data;
    })
    .catch((error) => {
      trajectoryCache.inFlight = null;
      throw error;
    });

  return trajectoryCache.inFlight;
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === "object") {
    return req.body;
  }

  if (typeof req.body === "string" && req.body.trim()) {
    return JSON.parse(req.body);
  }

  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  }

  if (chunks.length === 0) {
    return {};
  }

  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function getErrorMessage(payload, fallback) {
  if (payload && typeof payload === "object") {
    if (typeof payload.error === "string") {
      return payload.error;
    }

    if (
      payload.error &&
      typeof payload.error === "object" &&
      typeof payload.error.message === "string"
    ) {
      return payload.error.message;
    }
  }

  return fallback;
}

function sanitizeAssistantText(value) {
  if (typeof value !== "string") {
    return "";
  }

  return value
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/^<think>[\s\S]*$/i, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/__(.*?)__/g, "$1")
    .replace(/^#+\s*/gm, "")
    .trim();
}

async function requestGroqCompletion(systemPrompt, userPrompt) {
  if (!groqApiKey) {
    throw new Error("GROQ_API_KEY is not configured.");
  }

  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort();
  }, aiTimeoutMs);

  try {
    const response = await fetch(groqApiUrl, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${groqApiKey}`,
      },
      body: JSON.stringify({
        model: aiModel,
        temperature: 0.35,
        max_completion_tokens: 500,
        reasoning_format: "hidden",
        reasoning_effort: "none",
        messages: [
          {
            role: "system",
            content: systemPrompt,
          },
          {
            role: "user",
            content: userPrompt,
          },
        ],
      }),
    });

    const rawText = await response.text();
    let payload = null;

    if (rawText.trim()) {
      try {
        payload = JSON.parse(rawText);
      } catch {
        payload = null;
      }
    }

    if (!response.ok) {
      throw new Error(getErrorMessage(payload, `Groq request failed with ${response.status}.`));
    }

    const answer = sanitizeAssistantText(payload?.choices?.[0]?.message?.content);
    if (!answer) {
      throw new Error("The AI provider returned an empty response.");
    }

    return {
      answer,
      model: payload?.model || aiModel,
    };
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("AI request timed out.");
    }

    throw error;
  } finally {
    clearTimeout(timer);
  }
}

function buildExplanationPrompts({ question, currentPhase, focusedPhase, latestUpdate, recentUpdates }) {
  const systemPrompt = [
    "You are an Artemis II mission explainer for non-experts.",
    "Use the provided mission context and latest NASA updates.",
    "Be accurate, avoid making up telemetry or events, and say clearly when official data was not provided.",
    "Keep answers concise, vivid, and plain-language by default.",
    "Default to 2 to 4 short sentences unless the user clearly asks for more detail.",
    "Do not use markdown, bullet lists, headings, bold markers, or asterisks in the answer.",
    "If the user asks about jargon, define it simply.",
    "Do not present yourself as NASA or an official source.",
  ].join(" ");

  const recentUpdateLines = Array.isArray(recentUpdates)
    ? recentUpdates
        .slice(0, 3)
        .map((update, index) => {
          return `${index + 1}. ${update.title} (${update.publishedAt}) - ${update.summary}`;
        })
        .join("\n")
    : "None provided.";

  const userPrompt = `
User question:
${question.trim()}

Current live phase:
${currentPhase.title}
${currentPhase.plainLanguageExplanation}
Status headline: ${currentPhase.statusHeadline}

Focused explainer phase:
${focusedPhase.title}
${focusedPhase.summary}
Crew activity: ${focusedPhase.crewContext?.crewActivity ?? "Not provided"}
Window view: ${focusedPhase.crewContext?.windowView ?? "Not provided"}
Operational focus: ${focusedPhase.crewContext?.operationalFocus ?? "Not provided"}

Latest official NASA update:
${latestUpdate ? `${latestUpdate.title} (${latestUpdate.publishedAt}) - ${latestUpdate.summary}` : "Not provided"}

Recent official NASA updates:
${recentUpdateLines}
`.trim();

  return { systemPrompt, userPrompt };
}

function sendJson(res, statusCode, payload) {
  res.status(statusCode).json(payload);
}

export function getHealthPayload() {
  return {
    ok: true,
    aiProvider,
    model: aiModel,
    timeoutMs: aiTimeoutMs,
    groqConfigured: Boolean(groqApiKey),
  };
}

export function handleHealth(_req, res) {
  sendJson(res, 200, getHealthPayload());
}

export async function handleTrajectory(_req, res) {
  try {
    const data = await getCachedOfficialTrajectory();
    sendJson(res, 200, data);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown trajectory request error";
    sendJson(res, 502, { error: message });
  }
}

export async function handleExplain(req, res) {
  let body;

  try {
    body = await readJsonBody(req);
  } catch {
    sendJson(res, 400, { error: "Invalid JSON body." });
    return;
  }

  const { question, currentPhase, focusedPhase, latestUpdate, recentUpdates } = body ?? {};

  if (
    typeof question !== "string" ||
    !question.trim() ||
    !currentPhase?.title ||
    !focusedPhase?.title
  ) {
    sendJson(res, 400, {
      error: "Missing required fields for explanation request.",
    });
    return;
  }

  try {
    const { systemPrompt, userPrompt } = buildExplanationPrompts({
      question,
      currentPhase,
      focusedPhase,
      latestUpdate,
      recentUpdates,
    });

    const data = await requestGroqCompletion(systemPrompt, userPrompt);
    sendJson(res, 200, data);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown AI request error";
    sendJson(res, 502, { error: message });
  }
}
