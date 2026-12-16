import { readFile, writeFile, mkdir } from "node:fs/promises";
import { XMLParser } from "fast-xml-parser";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getMessaging } from "firebase-admin/messaging";

const feedUrl = process.env.GAZDAGROW_RSS_URL || "https://gazdagrow.hu/feed/";
const statePath = "data/seen-wordpress-posts.json";
const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_", textNodeName: "#text" });

function asArray(value) {
  if (value == null) return [];
  return Array.isArray(value) ? value : [value];
}
function plain(value) {
  if (typeof value === "string") return value;
  if (value && typeof value === "object") return String(value["#text"] ?? "");
  return "";
}
function categoryFor(item) {
  const cats = asArray(item.category).map(plain).join(" ").toLowerCase();
  const text = `${cats} ${plain(item.title)} ${plain(item.description)}`.toLowerCase();
  if (/pályázat|támogatás|beruházás|fiatal gazda|agrár-beruházás/.test(text)) return "gazdagrow_funding";
  if (/határidő|beadási időszak|egységes kérelem|jogvesztő/.test(text)) return "gazdagrow_deadlines";
  return "gazdagrow_news";
}
function idFor(item) {
  return plain(item.guid) || plain(item.link) || plain(item.title);
}
function stripHtml(value) {
  return plain(value).replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&#8217;/g, "’").replace(/&#8211;/g, "–").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
}

const response = await fetch(feedUrl, {
  headers: { "user-agent": "GazdaGrow-NewsWatcher/1.0 (+https://gazdagrow.hu)" },
  signal: AbortSignal.timeout(25000)
});
if (!response.ok) throw new Error(`RSS feed returned HTTP ${response.status}: ${feedUrl}`);
const xml = await response.text();
const parsed = parser.parse(xml);
const items = asArray(parsed?.rss?.channel?.item ?? parsed?.feed?.entry);
if (!items.length) throw new Error("The RSS/Atom feed returned no entries or has an unsupported structure.");

let known = [];
try {
  const saved = JSON.parse(await readFile(statePath, "utf8"));
  known = Array.isArray(saved.seen) ? saved.seen : [];
} catch {}

const knownSet = new Set(known);
const fresh = items.filter(item => {
  const id = idFor(item);
  return id && !knownSet.has(id);
});

const serviceAccountText = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
if (!serviceAccountText) throw new Error("Missing FIREBASE_SERVICE_ACCOUNT_JSON GitHub Actions secret.");
const serviceAccount = JSON.parse(serviceAccountText);
const app = getApps()[0] ?? initializeApp({ credential: cert(serviceAccount) });
const messaging = getMessaging(app);

if (known.length === 0) {
  // First run: establish a baseline and do not send notifications for old articles.
  for (const item of items) knownSet.add(idFor(item));
  console.log(`Initial baseline saved: ${items.length} existing articles; no old notifications sent.`);
} else if (fresh.length) {
  // Send older new entries first so notifications arrive in publication order.
  for (const item of [...fresh].reverse()) {
    const title = stripHtml(item.title) || "Új GazdaGrow-cikk";
    const body = stripHtml(item.description).slice(0, 150) || "Új szakmai információ jelent meg a GazdaGrow honlapján.";
    const url = plain(item.link) || "https://gazdagrow.hu/hirek/";
    const topic = categoryFor(item);
    const messageId = await messaging.send({
      topic,
      notification: { title: "Új GazdaGrow-cikk", body: title },
      data: { title, url, category: topic },
      android: { priority: "high", notification: { channelId: "gazdagrow_news", clickAction: "FCM_PLUGIN_ACTIVITY" } }
    });
    console.log(`Sent ${messageId} to ${topic}: ${title} — ${url}`);
    knownSet.add(idFor(item));
  }
} else {
  console.log("No new articles.");
}

await mkdir("data", { recursive: true });
const nextState = {
  feed: feedUrl,
  checkedAt: new Date().toISOString(),
  seen: [...knownSet].filter(Boolean).slice(-1000)
};
await writeFile(statePath, JSON.stringify(nextState, null, 2) + "\n");
console.log(`Saved ${nextState.seen.length} known article IDs.`);
