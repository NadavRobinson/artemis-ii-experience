import type { OfficialTrajectoryData, OfficialUpdate } from "../types/mission";

const ARTEMIS_RSS_URL = "https://www.nasa.gov/blogs/artemis/feed/";

function htmlToText(html: string) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  return (doc.body.textContent ?? "").replace(/\s+/g, " ").trim();
}

export async function fetchArtemisUpdates() {
  const response = await fetch(ARTEMIS_RSS_URL, {
    headers: {
      Accept: "application/rss+xml, application/xml, text/xml",
    },
  });

  if (!response.ok) {
    throw new Error(`NASA feed request failed with ${response.status}`);
  }

  const xml = await response.text();
  const parser = new DOMParser();
  const doc = parser.parseFromString(xml, "application/xml");
  const items = Array.from(doc.querySelectorAll("item"));

  const updates = items
    .map((item) => {
      const title = item.querySelector("title")?.textContent?.trim() ?? "";
      const link = item.querySelector("link")?.textContent?.trim() ?? "";
      const publishedAt = item.querySelector("pubDate")?.textContent?.trim() ?? "";
      const description = item.querySelector("description")?.textContent?.trim() ?? "";

      if (!title || !link || !publishedAt || !description) {
        return null;
      }

      return {
        title,
        link,
        publishedAt: new Date(publishedAt).toISOString(),
        summary: htmlToText(description),
        source: "NASA Artemis Blog",
      } satisfies OfficialUpdate;
    })
    .filter((item): item is OfficialUpdate => {
      return item !== null && item.title.toLowerCase().includes("artemis ii");
    });

  return updates;
}

export async function fetchOfficialTrajectory() {
  const response = await fetch("/api/trajectory");

  if (!response.ok) {
    throw new Error(`Trajectory request failed with ${response.status}`);
  }

  return (await response.json()) as OfficialTrajectoryData;
}
