import { check, decode, initial, type State } from "./src/domain";
const main = "repflow.v2",
  old = "repflow.v1",
  backup = "repflow.recovery.v2";
const current = () => localStorage.getItem(main) ?? localStorage.getItem(old);
let baseline: string | null = null;
let mode: "pending" | "writer" | "reader" | "fallback" = "fallback";
let release: (() => void) | undefined;
// Hold a single writer for this file. Readers can reload after the writer closes.
function acquire() {
  if (!navigator.locks || release || mode === "pending") return;
  mode = "pending";
  navigator.locks
    .request(
      "repflow:" + location.pathname,
      { ifAvailable: true },
      async (lock) => {
        if (!lock) {
          mode = "reader";
          return;
        }
        mode = "writer";
        await new Promise<void>((resolve) => {
          release = resolve;
        });
      },
    )
    .catch(() => {
      mode = "fallback";
    });
}
if (typeof window !== "undefined") {
  acquire();
  window.addEventListener("pagehide", () => {
    release?.();
    release = undefined;
    mode = "reader";
  });
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) location.reload();
  });
}
export function read() {
  baseline = current();
  if (baseline === null && localStorage.getItem(backup) !== null)
    throw Error("recovery");
  return baseline === null ? initial() : decode(baseline);
}
export function recovery() {
  const copy = localStorage.getItem(backup);
  return copy ? decode(copy) : null;
}
export function write(d: State) {
  check(d);
  if (mode === "reader" || mode === "pending" || current() !== baseline)
    throw Error("conflict");
  const json = JSON.stringify(d);
  if (json === baseline) return;
  // Never change the last known good state until the primary commit succeeds.
  try {
    localStorage.setItem(main, json);
  } catch (error) {
    if (!(
      error instanceof DOMException &&
      error.name === "QuotaExceededError" &&
      localStorage.getItem(backup) &&
      baseline
    ))
      throw error;
    // Free the optional mirror before retrying a quota-limited write.
    try {
      decode(baseline);
    } catch {
      throw error;
    }
    const copy = localStorage.getItem(backup);
    localStorage.removeItem(backup);
    try {
      localStorage.setItem(main, json);
    } catch (retry) {
      if (copy) localStorage.setItem(backup, copy);
      throw retry;
    }
  }
  baseline = json;
  try {
    localStorage.removeItem(old);
    if (!d.ready) localStorage.removeItem(backup);
    else localStorage.setItem(backup, json);
  } catch {
    /* A successful primary commit remains authoritative. */
  }
}
