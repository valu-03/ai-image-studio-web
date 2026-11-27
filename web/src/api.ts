// The browser's side of the API: the option lists and the prompt builder.
// Nothing here needs a key, and nothing leaves the server for a provider.

export type Option = { key: string; label: string; phrase: string; group?: string };
export type LookOptions = {
  style: { styles: Option[] };
  lighting: { setups: Option[] };
  camera: { verticals: Option[]; sizes: Option[] };
  composition: { guides: Option[] };
  color: { moods: Option[]; film_looks: Option[] };
  posing: { poses: Option[] };
  capture: { film_stock: Option[] };
};
export type Options = {
  look: LookOptions;
  switches: string[];
  layers: string[];
  kinds: string[];
  aspects: string[];
};
export type Realism = { kind: string; before: number; score: number; missing: string[]; banned: string[] };
export type Preview = {
  prompt: string; scene: string; warnings: string[]; realism: Realism | null;
  /** The phrase each picked Look part wrote into the prompt, keyed by part (lighting, camera, color…). */
  look: Record<string, string>;
};

export type LookChoice = {
  style: string;
  lighting: string;
  vertical: string;
  size: string;
  composition: string;
  color: string; // "mood:<key>" or "film:<key>"
  posing: string;
  film: string;
};

export type Shot = {
  subject: string;
  action: string;
  setting: string;
  details: string;
  look: LookChoice;
  realism: boolean;
  kind: string;
  switches: Record<string, boolean>;
  aspect: string;
};

export const EMPTY_LOOK: LookChoice = {
  style: "", lighting: "", vertical: "", size: "", composition: "", color: "", posing: "", film: "",
};

export const EMPTY_SHOT: Shot = {
  subject: "", action: "", setting: "", details: "", look: EMPTY_LOOK, realism: true, kind: "",
  // Cinematic by default: the phone-snapshot look is something a visitor opts into.
  switches: { snapshot: false }, aspect: "",
};

/** The look as the engine reads it: only the parts that were chosen. */
export function lookBody(look: LookChoice): Record<string, Record<string, string>> {
  const out: Record<string, Record<string, string>> = {};
  if (look.style) out.style = { style: look.style };
  if (look.lighting) out.lighting = { setup: look.lighting };
  if (look.vertical || look.size) {
    out.camera = {};
    if (look.vertical) out.camera.vertical = look.vertical;
    if (look.size) out.camera.size = look.size;
  }
  if (look.composition) out.composition = { guide: look.composition };
  if (look.color.startsWith("mood:")) out.color = { mood: look.color.slice(5) };
  if (look.color.startsWith("film:")) out.color = { film_look: look.color.slice(5) };
  if (look.posing) out.posing = { pose: look.posing };
  if (look.film) out.capture = { film_stock: look.film };
  return out;
}

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body) headers.set("Content-Type", "application/json");
  const res = await fetch(path, { ...init, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail = (data as { detail?: unknown }).detail;
    throw new Error(typeof detail === "string"
      ? detail
      : "The prompt builder did not answer (" + res.status + "). Try again in a moment.");
  }
  return data as T;
}

export const api = {
  options: () => call<Options>("/api/options"),
  preview: (shot: Shot, signal?: AbortSignal) =>
    call<Preview>("/api/prompt", {
      method: "POST", signal, body: JSON.stringify({ ...shot, look: lookBody(shot.look) }),
    }),
};
