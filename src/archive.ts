import { uid, type State } from "./domain";
import { journalFile, send } from "./device";
export async function backup(d: State) {
  const photos: Record<string, string[]> = {};
  let size = JSON.stringify(d).length;
  for (const w of d.active ? [...d.history, d.active] : d.history)
    if (w.picture) {
      const pair = await journalFile(w.picture);
      if (!pair) throw Error();
      size += pair[0].length + pair[1].length + 100;
      if (size > 150000000) throw Error("large");
      photos[w.picture] = pair;
    }
  await send("RepFlow.json", JSON.stringify({ ...d, photos }));
}
export async function restorePictures(
  data: State,
  apply: (v: State) => boolean,
) {
  const { photos, ...clean } = data as State & {
    photos?: Record<string, string[]>;
  };
  const added: string[] = [];
  const history = [];
  try {
    for (const w of data.active
      ? [...data.history, data.active]
      : data.history) {
      if (!w.picture) {
        history.push(w);
        continue;
      }
      const pair = photos?.[w.picture];
      if (!validPair(pair)) throw Error();
      const picture = uid();
      added.push(picture);
      await journalFile(picture, pair);
      history.push({ ...w, picture });
    }
    const active = data.active ? history.pop() : undefined;
    if (!apply({ ...clean, history, active })) throw Error();
  } catch (e) {
    await Promise.allSettled(added.map((id) => journalFile(id, null)));
    throw e;
  }
}

// Bounded, independently importable photo packs for large offline journals.
export const packSize = 10;
export function withPhotos(d: State) {
  return (d.active ? [d.active, ...d.history] : d.history).filter(
    (w) => !!w.picture,
  );
}
export async function saveRecords(d: State) {
  const strip = (w: State["history"][number]) => ({ ...w, picture: undefined });
  const clean = {
    ...d,
    history: d.history.map(strip),
    active: d.active && strip(d.active),
  };
  await send("RepFlow-registros.json", JSON.stringify(clean));
}
export async function savePack(d: State, index: number) {
  const rows = withPhotos(d).slice(index * packSize, (index + 1) * packSize);
  const entries = [];
  for (const w of rows) {
    const pair = await journalFile(w.picture!);
    if (!pair) throw Error();
    entries.push({ id: w.id, start: w.start, pair });
  }
  if (!entries.length) throw Error();
  await send(
    "RepFlow-fotos-" + (index + 1) + ".json",
    JSON.stringify({ kind: "photos", entries }),
  );
}
export async function addPack(
  d: State,
  entries: { id: string; start: number; pair: string[] }[],
  apply: (s: State) => boolean,
) {
  if (!Array.isArray(entries) || !entries.length || entries.length > packSize)
    throw Error();
  const added: string[] = [];
  try {
    const history = [...d.history];
    let active = d.active;
    for (const { id, start, pair } of entries) {
      const index = history.findIndex((w) => w.id === id && w.start === start);
      const w =
        index >= 0
          ? history[index]
          : active?.id === id && active?.start === start
            ? active
            : undefined;
      if (!w || !validPair(pair)) throw Error();
      if (w.picture) continue;
      const picture = uid();
      added.push(picture);
      await journalFile(picture, pair);
      if (index >= 0) history[index] = { ...w, picture };
      else active = { ...w, picture };
    }
    if (added.length && !apply({ ...d, history, active })) throw Error();
    return added.length;
  } catch (error) {
    await Promise.allSettled(added.map((id) => journalFile(id, null)));
    throw error;
  }
}

function validPair(pair: unknown): pair is string[] {
  return !(
    !Array.isArray(pair) ||
    pair.length !== 2 ||
    pair.some(
      (v) =>
        typeof v !== "string" ||
        v.length > 6000000 ||
        !/^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+/=]+$/.test(v),
    )
  );
}
