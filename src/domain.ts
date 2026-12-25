import { gear, groups, key, library, type Exercise } from "./catalog.ts";
export const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
export const methods = [
  "Normal",
  "Aquecimento|Warm-up",
  "Drop set",
  "Bi-set|Paired set",
  "Supersérie|Superset",
  "Rest-pause",
  "Circuito|Circuit",
];
export const modes = ["Reps", "Segundos|Seconds", "Metros|Meters"];
export const profile = {
  name: "",
  photo: "",
  goal: 3,
  lang: 0,
  unit: 0,
  rest: 90,
  level: 0,
  aim: 0,
  place: 0,
  equipment: [] as number[],
  height: "",
  vibrate: true,
  awake: false,
  alert: false,
  sound: false,
  motion: true,
  remind: "18:00",
  days: [] as number[],
  big: false,
  weekly: false,
  light: false,
  accent: 0,
  autoplay: true,
};
export type Profile = typeof profile;
export const target = (id: string) => ({
  id,
  n: 3,
  range: "8–12",
  load: "",
  rest: -1,
  note: "",
  method: 0,
});
export type Target = ReturnType<typeof target>;
export const plan = (name = "", ids: string[] = []) => ({
  id: uid(),
  name,
  items: ids.map(target),
  days: [] as number[],
  folder: "",
  star: false,
  archived: false,
});
export type Plan = ReturnType<typeof plan>;
export const entry = () => ({
  kg: "",
  reps: "",
  done: false,
  rpe: "",
  rir: "",
  method: 0,
});
export type Entry = ReturnType<typeof entry>;
export type Item = Target & { sets: Entry[] };
export type Session = {
  picture?: string;
  id: string;
  plan: string;
  name: string;
  start: number;
  end: number;
  index: number;
  items: Item[];
  note: string;
  rating: number;
  paused: number;
  idle: number;
  restOwner?: string;
  until: number;
  left: number;
  restStart: number;
  rested: number;
  lastAction?: number;
};
export type State = {
  version: 2;
  ready: boolean;
  p: Profile;
  plans: Plan[];
  selected: string;
  custom: Exercise[];
  favorites: string[];
  history: Session[];
  active?: Session;
  weights: { day: string; kg: number; waist: string; arm: string }[];
};
export function initial(): State {
  const plans = [
    [0, 1, 2, 12, 13, 14],
    [3, 4, 5, 9, 10, 11],
    [18, 19, 21, 24, 27],
  ].map((row, i) => plan("ABC"[i], row.map(oldKey)));
  return {
    version: 2,
    ready: false,
    p: { ...profile },
    plans,
    selected: plans[0].id,
    custom: [],
    favorites: [],
    history: [],
    weights: [],
  };
}
const oldKey = (i: number) => key(Math.floor(i / 3), i % 3);
export const day = (n: number) => {
  const d = new Date(n);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
};
export function shift(n: number, days = 0) {
  const d = new Date(n);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return +d;
}
export const validDay = (s: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(s) && day(+new Date(s + "T00:00:00")) === s;
export const validRange = (range: string) => {
  const m = /^\s*(\d{1,4})\s*(?:[-–—]\s*(\d{1,4}))?\s*(?:s|m)?\s*$/.exec(range);
  return !!m && +m[1] > 0 && (!m[2] || +m[2] >= +m[1]);
};
export const weekday = (n: number) => (new Date(n).getDay() + 6) % 7;
export const monday = (n: number) => shift(n, -weekday(n));
export const done = (a: Item) => a.sets.filter((x) => x.done);
export const previous = (h: Session[], id: string) =>
  h
    .flatMap((w) => w.items.filter((x) => x.id === id && done(x).length))
    .map(done);
export const record = (h: Session[], id: string) =>
  previous(h, id)
    .flat()
    .reduce((m, s) => Math.max(m, +s.kg), 0);
export const valid = (e: Entry) =>
  /^\d{1,4}(\.\d{1,4})?$/.test(e.kg) &&
  /^[1-9]\d{0,5}$/.test(e.reps) &&
  [e.rpe, e.rir].every((v) => !v || (/^\d+(\.\d)?$/.test(v) && +v <= 10));
export const item = (x: Target, h: Session[]): Item => {
  const prev = previous(h, x.id)[0] || [];
  return {
    ...x,
    sets: Array.from({ length: x.n }, (_, i) => ({
      ...entry(),
      kg: x.load || prev[i]?.kg || "",
      reps: prev[i]?.reps || "",
      method: x.method,
    })),
  };
};
export function start(p: Plan, h: Session[], now = Date.now()): Session {
  return {
    id: uid(),
    plan: p.id,
    name: p.name,
    start: now,
    end: 0,
    index: 0,
    items: p.items.map((x) => item(x, h)),
    note: "",
    rating: 0,
    paused: 0,
    idle: 0,
    until: 0,
    left: 0,
    restStart: 0,
    rested: 0,
  };
}
export function settle(w: Session, now: number) {
  return {
    ...w,
    restOwner: undefined,
    rested:
      w.rested +
      (w.restStart ? Math.max(0, Math.min(now, w.until) - w.restStart) : 0),
    until: 0,
    left: 0,
    restStart: 0,
  };
}
export function rest(w: Session, seconds: number, now = Date.now()) {
  return {
    ...settle(w, now),
    restOwner: seconds > 0 ? w.restOwner : undefined,
    until: seconds > 0 ? now + seconds * 1000 : 0,
    restStart: seconds > 0 ? now : 0,
  };
}
export const seconds = (w: Session, now: number) =>
  w.left || Math.max(0, Math.ceil((w.until - now) / 1000));
export const duration = (w: Session, now = Date.now()) =>
  Math.max(0, (w.end || w.paused || now) - w.start - w.idle);
export function stats(h: Session[], ex: Exercise[]) {
  let sets = 0,
    volume = 0,
    reps = 0,
    best = 0,
    count = 0,
    time = 0,
    peak = 0;
  const body = groups.map(() => 0),
    byId = new Map(ex.map((x) => [x.id, x]));
  for (const w of h) {
    time += duration(w);
    for (const i of w.items) {
      const x = byId.get(i.id);
      const rows = done(i);
      if (!rows.length || !x) continue;
      count++;
      for (const s of rows) {
        sets++;
        body[x.g]++;
        best = Math.max(best, +s.kg);
        if (!x.mode) {
          reps += +s.reps;
          volume += +s.kg * +s.reps;
          peak = Math.max(peak, +s.kg * +s.reps);
        }
      }
    }
  }
  return {
    sets,
    volume: +volume.toFixed(3),
    best,
    reps,
    body,
    count,
    time,
    peak,
    workouts: h.length,
  };
}
export const toggle = <T>(a: T[], x: T) =>
  a.includes(x) ? a.filter((y) => y !== x) : [...a, x];
export function commit(d: State, w: Session, now: number): State {
  const finished = {
    ...settle(w, now),
    end: w.end || now,
    index: 0,
    items: w.items
      .filter((i) => done(i).length)
      .map((i) => ({ ...i, sets: done(i) })),
  };
  if (
    !finished.items.length ||
    finished.items.some((i) => i.sets.some((s) => !valid(s)))
  )
    throw Error("invalid");
  const plans = d.plans.filter((x) => !x.archived),
    idx = plans.findIndex((x) => x.id === w.plan);
  return {
    ...d,
    active: w.end ? d.active : undefined,
    history: [finished, ...d.history.filter((v) => v.id !== w.id)].sort(
      (a, b) => b.end - a.end,
    ),
    selected:
      !w.end && idx >= 0 ? plans[(idx + 1) % plans.length].id : d.selected,
  };
}
const str = (x: unknown) => typeof x === "string" && x.length < 10000;
const cap = (x: unknown, n: number) => typeof x === "string" && x.length <= n;
const num = (v: number, max = 1e14) => Number.isFinite(v) && v >= 0 && v <= max;
const idx = (v: number, n: number) => Number.isInteger(v) && num(v, n - 1);
// Exact shape: every template key with the right type, and no extra keys
// beyond the explicitly allowed optional ones.
function same(a: object, b: object, extra: string[] = []) {
  return (
    !!a &&
    typeof a === "object" &&
    !Array.isArray(a) &&
    Object.keys(a).every((k) => k in b || extra.includes(k)) &&
    Object.entries(b).every(([k, v]) => {
      const x = a[k as keyof typeof a];
      return Array.isArray(v) ? Array.isArray(x) : typeof x === typeof v;
    })
  );
}
const unique = (a: { id: string }[]) =>
  a.every((x) => str(x.id) && /^[a-z0-9-]+$/i.test(x.id)) &&
  new Set(a.map((x) => x.id)).size === a.length;
export function check(d: State) {
  const photos = (d as State & { photos?: unknown; kind?: unknown }).photos,
    kind = (d as State & { kind?: unknown }).kind;
  if (
    !same(d, initial(), ["active", "photos", "kind"]) ||
    d.version !== 2 ||
    (kind !== undefined && kind !== "plan") ||
    (photos !== undefined &&
      (typeof photos !== "object" ||
        !photos ||
        Array.isArray(photos) ||
        Object.keys(photos).length > d.history.length + 1 ||
        !Object.entries(photos).every(
          ([k, v]) =>
            /^[a-z0-9]{6,40}$/.test(k) &&
            Array.isArray(v) &&
            v.length === 2 &&
            v.every((x) => cap(x, 6000000)),
        ))) ||
    d.plans.length > 1000 ||
    d.custom.length > 5000 ||
    d.favorites.length > 5000 ||
    d.history.length > 20000 ||
    d.weights.length > 20000 ||
    !cap(d.selected, 80) ||
    !same(d.p, profile) ||
    !cap(d.p.name, 200) ||
    !cap(d.p.height, 20) ||
    !idx(d.p.accent, 4) ||
    !idx(d.p.lang, 2) ||
    !idx(d.p.unit, 2) ||
    !num(d.p.rest, 3600) ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(d.p.remind) ||
    d.p.photo.length > 2000050 ||
    d.p.days.length > 7 ||
    !idx(d.p.goal - 1, 7) ||
    !idx(d.p.aim, 4) ||
    !idx(d.p.level, 3) ||
    !idx(d.p.place, 3) ||
    !d.p.days.every((i) => idx(i, 7)) ||
    new Set(d.p.days).size !== d.p.days.length ||
    d.p.equipment.length > gear.length ||
    !d.p.equipment.every((i) => idx(i, gear.length)) ||
    new Set(d.p.equipment).size !== d.p.equipment.length ||
    !d.favorites.every((x) => cap(x, 80)) ||
    new Set(d.favorites).size !== d.favorites.length ||
    !d.weights.every(
      (x) =>
        same(x, { day: "", kg: 0, waist: "", arm: "" }) &&
        /^\d{4}-\d{2}-\d{2}$/.test(x.day) &&
        Number.isFinite(Date.parse(x.day)) &&
        num(x.kg, 10000) &&
        x.kg > 0 &&
        day(+new Date(x.day + "T00:00:00")) === x.day &&
        cap(x.arm, 20) &&
        cap(x.waist, 20),
    ) ||
    (d.p.photo &&
      !/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(d.p.photo))
  )
    throw Error("profile");
  const ex = [...library, ...d.custom];
  if (
    !unique(ex) ||
    !d.custom.every(
      (x) =>
        same(x, { id: "", name: "", g: 0, e: 0 }, [
          "secondary",
          "mode",
          "tip",
          "level",
        ]) &&
        idx(x.e, gear.length) &&
        idx(x.g, groups.length) &&
        cap(x.name, 200) &&
        x.name.length > 0 &&
        idx(x.mode ?? 0, 3) &&
        (x.level === undefined || idx(x.level, 3)) &&
        (x.secondary === undefined ||
          (Array.isArray(x.secondary) &&
            x.secondary.length <= groups.length &&
            x.secondary.every((i) => idx(i, groups.length)) &&
            new Set(x.secondary).size === x.secondary.length)) &&
        (!x.tip || cap(x.tip, 2000)),
    )
  )
    throw Error("exercise");
  const ids = new Set(ex.map((x) => x.id));
  if (!d.favorites.every((x) => ids.has(x))) throw Error("exercise");
  const validTarget = (x: Target, item = false) =>
    same(x, target(""), item ? ["sets"] : []) &&
    ids.has(x.id) &&
    idx(x.n - 1, 50) &&
    idx(x.method, methods.length) &&
    cap(x.range, 40) &&
    cap(x.note, 2000) &&
    cap(x.load, 20) &&
    (x.rest === -1 || num(x.rest, 3600)) &&
    (!x.load || valid({ ...entry(), kg: x.load, reps: "1" }));
  if (
    !unique(d.plans) ||
    (d.plans.length
      ? !d.plans.some((p) => p.id === d.selected)
      : d.selected !== "") ||
    !d.plans.every(
      (p) =>
        same(p, plan()) &&
        cap(p.name, 200) &&
        cap(p.folder, 200) &&
        p.days.length <= 7 &&
        p.days.every((i) => idx(i, 7)) &&
        new Set(p.days).size === p.days.length &&
        p.items.length &&
        p.items.length <= 200 &&
        unique(p.items) &&
        p.items.every((x) => validTarget(x)),
    )
  )
    throw Error("plan");
  const sessions = d.active ? [d.active, ...d.history] : d.history;
  if (
    !unique(sessions) ||
    sessions.some(
      (w) =>
        w.picture !== undefined &&
        (typeof w.picture !== "string" || !/^[a-z0-9]{6,40}$/.test(w.picture)),
    ) ||
    sessions.some((w) => w.lastAction !== undefined && !num(w.lastAction)) ||
    !sessions.every(
      (w) =>
        same(w, start(plan(), []), ["picture", "restOwner", "lastAction"]) &&
        cap(w.name, 200) &&
        cap(w.note, 5000) &&
        cap(w.plan, 80) &&
        w.items.length <= 200 &&
        num(w.start) &&
        (w.restOwner === undefined || cap(w.restOwner, 120)) &&
        (w === d.active ||
          (w.items.length > 0 &&
            w.items.every((i) => i.sets.every((s) => s.done)))) &&
        (w === d.active ? w.end === 0 : w.end >= w.start && w.end > 0) &&
        idx(w.rating, 6) &&
        unique(w.items) &&
        num(w.end) &&
        num(w.until) &&
        num(w.idle) &&
        num(w.left) &&
        num(w.rested) &&
        num(w.paused) &&
        num(w.restStart) &&
        idx(w.index, Math.max(1, w.items.length)) &&
        w.items.every(
          (i) =>
            validTarget(i, true) &&
            Array.isArray(i.sets) &&
            i.sets.length &&
            i.sets.length <= 100 &&
            i.sets.every(
              (s) =>
                same(s, entry()) &&
                cap(s.kg, 20) &&
                cap(s.reps, 20) &&
                cap(s.rpe, 20) &&
                cap(s.rir, 20) &&
                idx(s.method, methods.length) &&
                (!s.done || valid(s)),
            ),
        ),
    )
  )
    throw Error("workout");
  return d;
}
export function decode(raw: string): State {
  const a = JSON.parse(raw);
  if (a.version !== undefined) {
    if (a.p) a.p = { light: false, accent: 0, autoplay: true, ...a.p };
    const state = check(a);
    state.history.sort((l, r) => r.end - l.end);
    state.weights.sort((l, r) => r.day.localeCompare(l.day));
    return state;
  }
  if (!Array.isArray(a.plans) || !Array.isArray(a.history)) throw Error();
  const d = initial();
  d.ready = true;
  d.p = { ...profile, lang: a.lang, rest: a.rest };
  d.plans = a.plans.map((p: { name: string; ids: number[] }) =>
    plan(p.name, p.ids.map(oldKey)),
  );
  d.selected = d.plans[a.selected].id;
  const convert = (w: {
    name: string;
    start: number;
    end: number;
    index?: number;
    paused?: number;
    until?: number;
    items: { id: number; sets: Entry[] }[];
  }) => {
    const p = d.plans.find((p) => p.name === w.name) || plan(w.name);
    return {
      ...start(p, [], w.start),
      end: w.end,
      index: w.index || 0,
      left: w.paused || 0,
      until: w.until || 0,
      items: w.items.map((i) => ({
        ...target(oldKey(i.id)),
        sets: i.sets.map((s) => ({ ...entry(), ...s })),
      })),
    };
  };
  d.history = a.history.map(convert);
  if (a.active) d.active = convert(a.active);
  return check(d);
}

// Long gaps stop at the last interaction or the end of the scheduled rest.
export function pauseIfIdle(w: Session, now: number) {
  const last = Math.max(w.start, w.lastAction ?? w.start, w.until);
  if (w.paused || w.end || now - last < 1800000) return w;
  return { ...settle(w, last), paused: last, left: w.left };
}
export function planFilters(plans: Plan[], history: Session[]) {
  const names = new Map(plans.map((p) => [p.id, p.name]));
  const byId = new Map<string, string>();
  for (const w of history)
    if (!byId.has(w.plan)) byId.set(w.plan, names.get(w.plan) ?? w.name);
  const counts = new Map<string, number>();
  for (const name of byId.values())
    counts.set(name, (counts.get(name) ?? 0) + 1);
  return Array.from(byId, ([id, name]) => ({
    id,
    label: counts.get(name)! > 1 ? name + " · " + id.slice(-6) : name,
  }));
}

export function validateDates(d: State, now = Date.now()) {
  if (d.history.some((w) => w.end > now) || (d.active && d.active.start > now))
    throw Error("future");
}
export function setRest(
  w: Session,
  id: string,
  index: number,
  undo: boolean,
  delay: number,
  now = Date.now(),
) {
  const owner = id + ":" + index;
  if (undo) return w.restOwner === owner ? settle(w, now) : w;
  return { ...rest(w, delay, now), restOwner: delay > 0 ? owner : undefined };
}
export function progression(z: Target, past: Entry[][]) {
  const match = /^\s*\d+\s*[-–—]\s*(\d+)\s*$/.exec(z.range);
  if (!match || past.length < 2) return;
  const sets = past.slice(0, 2).map((row) => row.filter((e) => e.method === 0));
  const load = Number(sets[0][0]?.kg);
  if (
    !(load > 0) ||
    load > 9700 ||
    !sets.every(
      (row) =>
        row.length >= z.n &&
        row.every(
          (e) =>
            Number(e.kg) === load &&
            Number(e.reps) >= Number(match[1]) &&
            (!e.rpe || +e.rpe <= 8) &&
            (!e.rir || +e.rir >= 2),
        ),
    )
  )
    return;
  const next = +(load * 1.025).toFixed(2);
  if (next > load) return next;
}
