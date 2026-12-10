import { randomUUID } from "node:crypto";

const TZ = "America/Cancun";
const HOUR = "10";
const SUBSCRIPTION_ID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
export const RULE_KEY = /^[A-Za-z0-9_-]{1,100}$/;
export const SCHEDULE_VERSION = 1;
export const TARGET_LIMIT = 100;

function clock(now) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", hourCycle: "h23"
  }).formatToParts(now);
  const p = Object.fromEntries(parts.map(({type, value}) => [type, value]));
  return { day: `${p.year}-${p.month}-${p.day}`, hour: p.hour };
}

export function scheduleAvailable(tenant, environment = process.env) {
  return tenant === "uai-so" && environment.VERCEL_ENV === "production" &&
    !!String(environment.CRON_SECRET || "").trim();
}

export function canScheduleDay(day, now = new Date()) {
  if (typeof day !== "string" || !DAY.test(day)) return false;
  const date = new Date(day + "T00:00:00Z");
  return Number.isFinite(+date) && date.toISOString().slice(0, 10) === day && day > clock(now).day;
}

export function scheduledState(rule, now = new Date()) {
  const s = rule?.schedule;
  if (!s || rule.schedule_version !== SCHEDULE_VERSION) return "manual";
  return s.status === "pending" && (s.day < clock(now).day ||
    (s.day === clock(now).day && clock(now).hour > HOUR)) ? "expired" : s.status;
}

function isDue(rule, day) {
  return rule && rule.ativa !== false && rule.schedule_version === SCHEDULE_VERSION &&
    rule.schedule?.status === "pending" && rule.schedule.day === day;
}

export async function runScheduledAutomations(db, { now = new Date(), resolveTargets, send }) {
  const {day, hour} = clock(now);
  const result = { day, processed: 0, accepted: 0, failed: 0 };
  if (hour !== HOUR) return { ...result, skipped: "outside_window" };
  const rules = (await db.ref("fidelity_automations").once("value")).val() || {};
  for (const [id, rule] of Object.entries(rules)) {
    if (!RULE_KEY.test(id) || !isDue(rule, day)) continue;
    const ref = db.ref(`fidelity_automations/${id}`);
    const deliveryKey = randomUUID();
    const claim = await ref.transaction(current => {
      // A fresh Firebase transaction may first see a null local cache.
      // A null candidate makes the SDK check the server revision; it is a no-op for an absent rule.
      if (current == null) return current;
      if (!isDue(current, day)) return;
      return { ...current, schedule: {...current.schedule, status: "running", delivery_key: deliveryKey, claimed_at: now.toISOString()} };
    }, undefined, false);
    if (!claim.committed || claim.snapshot.val()?.schedule?.delivery_key !== deliveryKey) continue;
    result.processed++;
    const current = claim.snapshot.val();
    const completed = { ...current.schedule, status: "failed", attempted: 0 };
    try {
      // An unknown provider result is never automatically retried: the provider
      // may already have accepted the request before the connection dropped.
      const subscriptionIds = [...new Set((await resolveTargets(current)).map(id => String(id || "").trim().toLowerCase()).filter(id => SUBSCRIPTION_ID.test(id)))].slice(0, TARGET_LIMIT);
      completed.attempted = subscriptionIds.length;
      if (!subscriptionIds.length) {
        completed.status = "empty";
      } else {
        const response = await send({subscriptionIds, titulo: current.titulo, mensagem: current.mensaje, idempotencyKey: deliveryKey});
        if (response?.id && !response.error && !response.skipped) {
          completed.status = "accepted";
          result.accepted++;
        }
      }
    } catch {}
    if (completed.status === "failed") result.failed++;
    completed.finished_at = new Date().toISOString();
    await ref.child("schedule").set(completed);
  }
  return result;
}
