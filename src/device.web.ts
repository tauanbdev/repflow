import type { Profile } from "./domain";
declare global {
  interface Window {
    RepFlowMobile?: {
      save: (name: string, data: string, isImage: boolean) => void;
      keep: (enabled: boolean) => void;
      rest: (until: number, en: boolean, sound: boolean) => void;
      configure: (s: string) => void;
      buzz: (n: number) => void;
    };
    repFlowBack?: () => boolean;
  }
}
const phone = window.RepFlowMobile;
export const native = !!phone;
export function buzz(ms: number) {
  phone?.buzz(ms);
}

export async function awake(on: boolean) {
  phone?.keep(on);
}
function download(name: string, url: string) {
  const a = document.createElement("a");
  a.download = name;
  a.href = url;
  a.click();
}
export async function send(name: string, data: string) {
  if (phone) return phone.save(name, data, false);
  const url = URL.createObjectURL(
    new Blob([data], {
      type: name.endsWith(".json")
        ? "application/json"
        : "text/csv;charset=utf-8",
    }),
  );
  download(name, url);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
function file(accept: string, camera = false) {
  return new Promise<File | undefined>((resolve) => {
    const f = document.createElement("input");
    f.type = "file";
    f.accept = accept;
    if (camera) f.setAttribute("capture", "user");
    f.onchange = () => resolve(f.files?.[0]);
    f.oncancel = () => resolve(undefined);
    f.click();
  });
}
export async function pick() {
  const f = await file(".json");
  if (f && f.size > 160000000) throw Error();
  return f?.text();
}
export async function photo() {
  const f = await file("image/*");
  if (!f) return;
  const b = await createImageBitmap(f),
    c = document.createElement("canvas");
  c.width = c.height = 260;
  const n = Math.min(b.width, b.height);
  c.getContext("2d")!.drawImage(
    b,
    (b.width - n) / 2,
    (b.height - n) / 2,
    n,
    n,
    0,
    0,
    260,
    260,
  );
  return c.toDataURL("image/jpeg", 0.84);
}
export async function story(node: React.RefObject<unknown>) {
  const ref = node.current as HTMLElement;
  const c = document.createElement("canvas");
  c.width = 1080;
  c.height = 1920;
  const ctx = c.getContext("2d")!;
  const rect = ref.getBoundingClientRect();
  ctx.scale(1080 / rect.width, 1920 / rect.height);
  ctx.fillStyle = getComputedStyle(ref).backgroundColor;
  ctx.fillRect(0, 0, rect.width, rect.height);
  for (const el of Array.from(ref.querySelectorAll<HTMLElement>("*"))) {
    const r = el.getBoundingClientRect(),
      s = getComputedStyle(el);
    if (el instanceof HTMLImageElement) {
      await el.decode();
      const scale = Math.max(
        r.width / el.naturalWidth,
        r.height / el.naturalHeight,
      );
      if (!scale) continue;
      const w = r.width / scale,
        h = r.height / scale;
      ctx.drawImage(
        el,
        (el.naturalWidth - w) / 2,
        (el.naturalHeight - h) / 2,
        w,
        h,
        r.left - rect.left,
        r.top - rect.top,
        r.width,
        r.height,
      );
    }
    if (!el.children.length && el.innerText) {
      ctx.fillStyle = s.color;
      ctx.font = s.fontSize + " " + s.fontFamily;
      ctx.textBaseline = "middle";
      ctx.fillText(
        el.innerText,
        r.left - rect.left,
        r.top - rect.top + r.height / 2,
        rect.width - 30,
      );
    }
  }
  const png = c.toDataURL();
  if (phone) return phone.save("RepFlow.png", png.split(",")[1], true);
  download("RepFlow.png", png);
}
export async function reminders(p: Profile) {
  phone?.configure(JSON.stringify(p));
}
export async function alarm(until: number, p: Profile) {
  phone?.rest(p.alert ? until : 0, !!p.lang, p.sound);
}
export async function chooseImage(camera: boolean) {
  const f = await file("image/*", camera);
  if (!f) return;
  const b = await createImageBitmap(f);
  function render(size: number) {
    const c = document.createElement("canvas"),
      scale = Math.min(1, size / Math.max(b.width, b.height));
    c.width = Math.max(1, Math.round(b.width * scale));
    c.height = Math.max(1, Math.round(b.height * scale));
    c.getContext("2d")!.drawImage(b, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.8);
  }
  try {
    return { uri: render(1440), ratio: b.width / b.height, thumb: render(180) };
  } finally {
    b.close();
  }
}
export async function encodeImage(
  _ref: React.RefObject<unknown>,
  image: { uri: string; ratio: number; thumb: string },
) {
  return [image.uri, image.thumb];
}
let db: Promise<IDBDatabase> | undefined;
function journalDb() {
  db ??= new Promise((ok, fail) => {
    const req = indexedDB.open("repflow.journal", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("images");
    req.onsuccess = () => ok(req.result);
    req.onerror = () => fail(req.error);
  });
  return db;
}
export async function journalIds(): Promise<string[]> {
  const conn = await journalDb();
  return new Promise((ok, fail) => {
    const req = conn.transaction("images").objectStore("images").getAllKeys();
    req.onsuccess = () => ok(req.result.map(String));
    req.onerror = () => fail(req.error);
  });
}
export async function journalFile(
  id: string,
  value?: string[] | null,
): Promise<string[] | undefined> {
  const conn = await journalDb();
  return new Promise((ok, fail) => {
    const tx = conn.transaction(
        "images",
        value === undefined ? "readonly" : "readwrite",
      ),
      store = tx.objectStore("images");
    const req =
      value === undefined
        ? store.get(id)
        : value === null
          ? store.delete(id)
          : store.put(value, id);
    tx.oncomplete = () => ok(value === undefined ? req.result : undefined);
    tx.onabort = () => fail(tx.error);
  });
}
