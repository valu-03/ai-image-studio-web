import { useEffect, useRef, useState } from "react";
import { Check, Copy, RotateCcw, Trash2 } from "lucide-react";
import { api, EMPTY_LOOK, EMPTY_SHOT, type LookChoice, type Option, type Options, type Preview, type Shot } from "./api";
import { addSaved, clearSaved, loadSaved, restoreSaved, when, type Saved } from "./history";

/** The eight layers a real photo has, in the engine's order, with the words a newcomer needs. */
const LAYERS: Record<string, { name: string; short: string; text: string }> = {
  core: { name: "Photo words", short: "Photo",
    text: "Words that tell the tool it is a real photo, like \"unretouched\" or \"real-world photography\". Without them it may paint an illustration." },
  camera: { name: "Camera", short: "Camera",
    text: "What took the picture: a DSLR, a phone, a film camera. Each one leaves its own look." },
  lighting: { name: "Light", short: "Light",
    text: "Where the light comes from and how hard it is. Real light comes from somewhere, so the shadows agree with each other." },
  lens: { name: "Lens", short: "Lens",
    text: "How wide the view is and what is out of focus. A blurred background is the lens at work." },
  texture: { name: "Texture", short: "Texture",
    text: "Pores, fabric weave, dust, scuffs. Real things are never perfectly smooth." },
  colour: { name: "Colour", short: "Colour",
    text: "The colour grade: warm, cold or muted. Real photos rarely have every colour turned up." },
  composition: { name: "Framing", short: "Framing",
    text: "Where the camera stands and what ends up in the frame. A slightly off-centre, unposed frame looks taken, not staged." },
  grain: { name: "Grain", short: "Grain",
    text: "The fine noise every camera adds. Perfectly clean pixels look computer-made." },
};
/** The order the layers are shown in everywhere on the page: hue order, matching LAYERS. */
const HUE_ORDER = ["core", "camera", "lighting", "lens", "texture", "colour", "composition", "grain"];
/** Which layer each Look choice belongs to, so its words get that layer's colour in the prompt. */
const LOOK_LAYER: Record<string, string> = {
  lighting: "lighting", camera: "camera", color: "colour", composition: "composition",
  capture: "grain", style: "core", posing: "composition",
};

const SWITCH_LABELS: Record<string, [string, string]> = {
  face_detail: ["Skin and face detail", "Pores and fine hairs, scaled to how close the shot is"],
  lived_in: ["Lived-in details", "Small marks that have a cause, like a crease from a strap"],
  scene_lighting: ["Light that fits the place", "A night bar gets lamp light, not midday sun"],
  contact_detail: ["Weight and contact", "Things press, crease and cast shadows where they touch"],
  material_detail: ["Real materials", "How wood, fabric and metal actually catch the light"],
  snapshot: ["Phone-photo feel", "A casual photo a friend took on a phone, instead of a cinematic frame"],
  background_life: ["A busy background", "People and clutter behind the subject"],
  moment: ["Caught mid-moment", "Mid-action, not posed for the camera"],
};
const KINDS: [string, string][] = [["", "Auto"], ["human", "Person"], ["animal", "Animal"],
  ["object", "Object"], ["place", "Place"]];
const ASPECT_NAMES: Record<string, string> = {
  "1:1": "Square 1:1", "4:5": "Portrait 4:5", "3:4": "Portrait 3:4", "2:3": "Tall 2:3",
  "3:2": "Classic 3:2", "4:3": "Standard 4:3", "16:9": "Widescreen 16:9", "9:16": "Vertical 9:16",
  "21:9": "Cinema 21:9",
};
const EXAMPLE: Partial<Shot> = {
  subject: "a ginger street cat", action: "sitting on the bonnet of a wet car",
  setting: "a narrow alley in Tokyo at night",
};

type Undo = { message: string; restore: () => void };

/** A shot started from a link: /?subject=…&action=…&setting=… */
function shotFromUrl(): Shot {
  const q = new URLSearchParams(window.location.search);
  const take = (name: string, max: number) => (q.get(name) ?? "").trim().slice(0, max);
  return { ...EMPTY_SHOT, subject: take("subject", 600), action: take("action", 600), setting: take("setting", 600) };
}

export default function App() {
  const [options, setOptions] = useState<Options | null>(null);
  const [loadError, setLoadError] = useState("");
  const [shot, setShot] = useState<Shot>(shotFromUrl);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [updating, setUpdating] = useState(false);
  const [previewError, setPreviewError] = useState("");
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState<Saved[]>(loadSaved);
  const [undo, setUndo] = useState<Undo | null>(null);
  const undoTimer = useRef<number>(0);
  const cardRef = useRef<HTMLElement>(null);
  const subjectRef = useRef<HTMLInputElement>(null);

  // The phone's bottom Copy bar hides while the card's own Copy button is on screen.
  const [copyInView, setCopyInView] = useState(false);
  useEffect(() => {
    const target = cardRef.current?.querySelector(".actions");
    if (!target || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([entry]) => setCopyInView(entry.isIntersecting));
    io.observe(target);
    return () => io.disconnect();
  }, [Boolean(shot.subject.trim())]);

  useEffect(() => {
    api.options().then(setOptions).catch((e) => setLoadError(e instanceof Error ? e.message : String(e)));
  }, []);

  // Build the prompt as the visitor types, debounced.
  const shotKey = JSON.stringify(shot);
  useEffect(() => {
    setCopied(false);
    if (!shot.subject.trim()) {
      setPreview(null);
      setPreviewError("");
      setUpdating(false);
      return;
    }
    setUpdating(true);
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      api.preview(shot, ctrl.signal)
        .then((p) => { setPreview(p); setPreviewError(""); setUpdating(false); })
        .catch((e) => {
          if (e.name === "AbortError") return;
          setPreviewError(e.message);
          setUpdating(false);
        });
    }, 300);
    return () => { clearTimeout(t); ctrl.abort(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shotKey]);

  const update = (patch: Partial<Shot>) => setShot((s) => ({ ...s, ...patch }));
  const setLook = (patch: Partial<LookChoice>) => setShot((s) => ({ ...s, look: { ...s.look, ...patch } }));

  function offerUndo(message: string, restore: () => void) {
    window.clearTimeout(undoTimer.current);
    setUndo({ message, restore });
    undoTimer.current = window.setTimeout(() => setUndo(null), 8000);
  }

  async function copy() {
    if (!preview?.prompt || updating) return;
    try {
      await navigator.clipboard.writeText(preview.prompt);
    } catch {
      setPreviewError("Your browser blocked copying. Select the prompt text and copy it by hand.");
      return;
    }
    setCopied(true);
    setSaved((list) => addSaved(list, {
      id: crypto.randomUUID(), subject: shot.subject.trim(), prompt: preview.prompt,
      score: shot.realism ? preview.realism?.score ?? null : null, created: Date.now(), shot,
    }));
  }

  // Ctrl+Enter (Cmd+Enter on a Mac) copies from anywhere on the page.
  const copyRef = useRef(copy);
  copyRef.current = copy;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); copyRef.current(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function startOver() {
    const before = shot;
    setShot(EMPTY_SHOT);
    offerUndo("Cleared the form.", () => setShot(before));
    subjectRef.current?.focus();
  }

  function openSaved(s: Saved) {
    const before = shot;
    setShot(s.shot);
    if (before.subject.trim()) offerUndo("Opened a saved prompt.", () => setShot(before));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function clearList() {
    const before = saved;
    setSaved(clearSaved());
    offerUndo("Cleared the list.", () => setSaved(restoreSaved(before)));
  }

  if (loadError) {
    return (
      <div className="fatal">
        <p>The prompt builder could not load its options. {loadError}</p>
        <button className="btn" onClick={() => location.reload()}>Reload the page</button>
      </div>
    );
  }

  const filled = Boolean(shot.subject.trim());

  return (
    <>
      <header className="topbar">
        <div className="wrap topbar-inner">
          <a className="brand" href="/"><img src="/favicon.svg" width="28" height="28" alt="" />AI Image Studio</a>
          <a href="#how">How it works</a>
          <a className="gh" href="https://github.com/valu-03/ai-image-studio">Desktop app on GitHub</a>
        </div>
        <div className="gels" aria-hidden="true">
          {Object.keys(LAYERS).map((k) => <i key={k} className={"g-" + k} />)}
        </div>
      </header>

      <main>
        <div className="wrap stage">
          <section aria-label="Build your prompt">
            <div className="intro">
              <h1>Write prompts that look like real photos</h1>
              <p>Say what is in the picture. The builder adds the light, the camera and the small details.</p>
            </div>

            <div className="group">
              <h2 className="visually-hidden">The scene</h2>
              <TextField label="Who or what is in the picture?" value={shot.subject} max={600} inputRef={subjectRef}
                placeholder="e.g. a ginger street cat" onChange={(subject) => update({ subject })} />
              <TextField label="What is it doing?" optional value={shot.action} max={600}
                placeholder="e.g. sitting on the bonnet of a wet car" onChange={(action) => update({ action })} />
              <TextField label="Where?" optional value={shot.setting} max={600}
                placeholder="e.g. a narrow alley in Tokyo at night" onChange={(setting) => update({ setting })} />
              <TextField label="Anything else?" optional value={shot.details} max={1200}
                placeholder="e.g. a red umbrella leaning on the wall" onChange={(details) => update({ details })} />
            </div>

            <div className="group">
              <h2 className="group-title">The look</h2>
              <p className="group-hint">Leave it on Auto and the builder picks what suits the scene.</p>
              {options
                ? <LookPanel options={options} look={shot.look} onChange={setLook} />
                : <p className="group-hint" role="status">Loading the looks…</p>}
              {Object.values(shot.look).some(Boolean) &&
                <button className="link" onClick={() => update({ look: EMPTY_LOOK })}>
                  <RotateCcw size={14} aria-hidden="true" /> Set the look back to Auto</button>}
            </div>

            <div className="group">
              <h2 className="group-title">The finish</h2>
              <label className="toggle">
                <input type="checkbox" checked={shot.realism} onChange={(e) => update({ realism: e.target.checked })} />
                <span>Real-photo details
                  <small>Fills in whatever your words left out, so all eight layers are covered.</small></span>
              </label>
              {shot.realism && <>
                <fieldset className="segmented">
                  <legend>The picture is mainly of</legend>
                  <div className="chips">
                    {KINDS.map(([value, label]) => (
                      <label key={value} className={"chip" + (shot.kind === value ? " on" : "")}>
                        <input type="radio" name="kind" checked={shot.kind === value} onChange={() => update({ kind: value })} />
                        {label}
                      </label>))}
                  </div>
                </fieldset>
                <details className="disclosure">
                  <summary>Choose which details get added</summary>
                  {(options?.switches ?? []).map((key) => {
                    const [label, help] = SWITCH_LABELS[key] ?? [key, ""];
                    return (
                      <label key={key} className="check">
                        <input type="checkbox" checked={shot.switches[key] ?? true}
                          onChange={(e) => update({ switches: { ...shot.switches, [key]: e.target.checked } })} />
                        <span>{label}<small>{help}</small></span>
                      </label>);
                  })}
                </details>
              </>}
              <SelectField label="Picture shape" value={shot.aspect} onChange={(aspect) => update({ aspect })}
                hint="Some generators read the shape from the prompt. Others have their own setting."
                options={[{ value: "", label: "Leave it out" },
                  ...(options?.aspects ?? []).map((a) => ({ value: a, label: ASPECT_NAMES[a] ?? a }))]} />
            </div>
          </section>

          <section className="viewer" aria-label="Your prompt">
            <article className="card" aria-busy={updating} ref={cardRef}>
              <PromptCard filled={filled} preview={preview} updating={updating} error={previewError}
                copied={copied} undo={undo} onCopy={copy} onReset={startOver}
                onExample={() => update(EXAMPLE)} onUndo={() => { undo?.restore(); setUndo(null); }} />
              <RealismCheck realism={preview?.realism ?? null} enabled={shot.realism} filled={filled}
                layers={options?.layers ?? Object.keys(LAYERS)} />
            </article>
          </section>
        </div>

        <HowItWorks />

        <RecentPrompts saved={saved} onOpen={openSaved} onClear={clearList} />
      </main>

      <footer className="foot">
        <div className="wrap foot-inner">
          <p>Free to use. Nothing you type is stored on our server; saved prompts stay in this browser.</p>
          <p>Built on the <a href="https://github.com/valu-03/ai-image-studio">AI Image Studio</a> prompt engine.</p>
        </div>
      </footer>

      {filled && !copyInView && (
        <div className="dock" role="region" aria-label="Copy your prompt">
          <span className="dock-meta num">{updating || !preview ? "Writing your prompt…" : `${wordCount(preview.prompt)} words ready`}</span>
          <button className="btn btn-key" onClick={copy} disabled={!preview || updating}>
            {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      )}
    </>
  );
}

function wordCount(text: string) {
  return text.split(/\s+/).filter(Boolean).length;
}

function TextField({ label, value, onChange, placeholder, optional, area, max, inputRef }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string;
  optional?: boolean; area?: boolean; max: number; inputRef?: React.RefObject<HTMLInputElement>;
}) {
  return (
    <label className="field">
      <span className="field-label">{label}{optional && <small> (optional)</small>}</span>
      {area
        ? <textarea rows={2} value={value} maxLength={max} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
        : <input type="text" ref={inputRef} value={value} maxLength={max} placeholder={placeholder}
            autoComplete="off" onChange={(e) => onChange(e.target.value)} />}
    </label>
  );
}

type SelectOpt = { value: string; label: string; group?: string };
function SelectField({ label, value, onChange, options, hint }: {
  label: string; value: string; onChange: (v: string) => void; options: SelectOpt[]; hint?: string;
}) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <SelectOptions options={options} />
      </select>
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  );
}

function SelectOptions({ options }: { options: SelectOpt[] }) {
  const groups = new Map<string, SelectOpt[]>();
  for (const o of options) groups.set(o.group ?? "", [...(groups.get(o.group ?? "") ?? []), o]);
  return <>{[...groups.entries()].map(([group, opts]) => group
    ? <optgroup key={group} label={group}>{opts.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</optgroup>
    : opts.map((o) => <option key={o.value} value={o.value}>{o.label}</option>))}</>;
}

/** Auto, a few chips, and a menu holding the rest. A picked chip fills with its layer's gel. */
function ChipPicker({ label, layer, value, onChange, options, featured, phrase }: {
  label: string; layer: string; value: string; onChange: (v: string) => void;
  options: SelectOpt[]; featured: number; phrase?: string;
}) {
  const top = options.slice(0, featured);
  const rest = options.slice(featured);
  const inRest = rest.some((o) => o.value === value);
  return (
    <div className={"field g-" + layer} role="group" aria-label={label}>
      <span className="field-label">{label}</span>
      <div className="chips">
        <button type="button" className="chip chip-auto" aria-pressed={value === ""} onClick={() => onChange("")}>Auto</button>
        {top.map((o) => (
          <button type="button" key={o.value} className="chip" aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}>{o.label}</button>))}
        {rest.length > 0 && (
          <select className={"chip-more" + (inRest ? " is-set" : "")} aria-label={"More " + label.toLowerCase()}
            value={inRest ? value : ""} onChange={(e) => onChange(e.target.value)}>
            <option value="">More…</option>
            <SelectOptions options={rest} />
          </select>)}
      </div>
      {phrase && <p className="phrase">Adds: “{phrase}”</p>}
    </div>
  );
}

function LookPanel({ options, look, onChange }: { options: Options; look: LookChoice; onChange: (p: Partial<LookChoice>) => void }) {
  const L = options.look;
  const opts = (list: Option[]) => list.map((o) => ({ value: o.key, label: o.label }));
  const find = (list: Option[], key: string) => list.find((o) => o.key === key)?.phrase;
  const colorPhrase = look.color.startsWith("mood:") ? find(L.color.moods, look.color.slice(5))
    : look.color.startsWith("film:") ? find(L.color.film_looks, look.color.slice(5)) : undefined;
  const moreSet = [look.style, look.vertical, look.composition, look.posing, look.film].filter(Boolean).length;
  return (
    <>
      <ChipPicker label="Light" layer="lighting" value={look.lighting} onChange={(lighting) => onChange({ lighting })}
        options={opts(L.lighting.setups)} featured={5} phrase={find(L.lighting.setups, look.lighting)} />
      <ChipPicker label="How close" layer="camera" value={look.size} onChange={(size) => onChange({ size })}
        options={opts(L.camera.sizes)} featured={8} phrase={find(L.camera.sizes, look.size)} />
      <ChipPicker label="Colour" layer="colour" value={look.color} onChange={(color) => onChange({ color })}
        featured={4} phrase={colorPhrase}
        options={[...L.color.moods.map((o) => ({ value: "mood:" + o.key, label: o.label, group: "Moods" })),
          ...L.color.film_looks.map((o) => ({ value: "film:" + o.key, label: o.label, group: "Like the film" }))]} />
      <details className="disclosure" open={moreSet > 0 || undefined}>
        <summary>More choices{moreSet > 0 && <span className="num"> ({moreSet} picked)</span>}</summary>
        <div className="two">
          <SelectField label="Style" value={look.style} onChange={(style) => onChange({ style })}
            hint={find(L.style.styles, look.style)}
            options={[{ value: "", label: "Auto" }, ...L.style.styles.map((o) => ({
              value: o.key, label: o.label, group: o.group === "stylised" ? "Illustrated and stylised" : "Photographic" }))]} />
          <SelectField label="Camera height" value={look.vertical} onChange={(vertical) => onChange({ vertical })}
            hint={find(L.camera.verticals, look.vertical)} options={[{ value: "", label: "Auto" }, ...opts(L.camera.verticals)]} />
          <SelectField label="Composition guide" value={look.composition} onChange={(composition) => onChange({ composition })}
            hint={find(L.composition.guides, look.composition)} options={[{ value: "", label: "None" }, ...opts(L.composition.guides)]} />
          <SelectField label="Pose" value={look.posing} onChange={(posing) => onChange({ posing })}
            hint={find(L.posing.poses, look.posing)} options={[{ value: "", label: "Auto" }, ...opts(L.posing.poses)]} />
          <SelectField label="Film stock" value={look.film} onChange={(film) => onChange({ film })}
            hint={find(L.capture.film_stock, look.film)} options={[{ value: "", label: "Auto" }, ...opts(L.capture.film_stock)]} />
        </div>
      </details>
    </>
  );
}

type Mark = { start: number; end: number; cls: string };

/** The prompt split into: your own words (bold), the look you picked (underlined in its layer's gel), and the rest. */
function PromptText({ preview }: { preview: Preview }) {
  const text = preview.prompt;
  const lower = text.toLowerCase();
  const marks: Mark[] = [];
  const add = (needle: string, cls: string) => {
    const n = needle.trim().replace(/\.$/, "").toLowerCase();
    if (!n) return;
    const at = lower.indexOf(n);
    if (at < 0) return;
    const m = { start: at, end: at + n.length, cls };
    if (!marks.some((o) => m.start < o.end && o.start < m.end)) marks.push(m);
  };
  add(preview.scene, "own");
  for (const [part, phrase] of Object.entries(preview.look ?? {})) {
    if (typeof phrase === "string") add(phrase, "look g-" + (LOOK_LAYER[part] ?? "core"));
  }
  marks.sort((a, b) => a.start - b.start);
  const out: React.ReactNode[] = [];
  let at = 0;
  marks.forEach((m, i) => {
    if (m.start > at) out.push(text.slice(at, m.start));
    out.push(<span key={i} className={m.cls}>{text.slice(m.start, m.end)}</span>);
    at = m.end;
  });
  out.push(text.slice(at));
  return <>{out}</>;
}

function PromptCard({ filled, preview, updating, error, copied, undo, onCopy, onReset, onExample, onUndo }: {
  filled: boolean; preview: Preview | null; updating: boolean; error: string; copied: boolean;
  undo: Undo | null; onCopy: () => void; onReset: () => void; onExample: () => void; onUndo: () => void;
}) {
  const hasLook = Object.keys(preview?.look ?? {}).length > 0;
  return (
    <>
      {!filled ? (
        <div className="empty">
          <h2>Your prompt appears here</h2>
          <p>Type who or what is in the picture and the full prompt writes itself as you go.</p>
          <div className="actions">
            <button className="btn" onClick={onExample}>Try an example</button>
          </div>
        </div>
      ) : (
        <>
          <div className="card-head">
            <h2>Your prompt</h2>
            <span className="card-meta num" role="status">{updating ? "Updating…" : preview ? `${wordCount(preview.prompt)} words` : ""}</span>
          </div>
          {preview
            ? <p className={"prompt" + (updating ? " is-stale" : "")}><PromptText preview={preview} /></p>
            : <div className="skeleton" aria-hidden="true"><span /><span /><span /></div>}
          {preview && (
            <p className="legend">
              <span><b>Bold</b> is what you wrote.</span>
              {hasLook && <span><span className="look g-lighting">Underlined</span> is a look you picked.</span>}
              <span>The rest is what the builder added.</span>
            </p>)}
          {preview?.warnings.map((w) => <p key={w} className="warn">{w}</p>)}
          {error && <p className="error" role="alert">{error}</p>}
          <div className="actions">
            <button className="btn btn-key" onClick={onCopy} disabled={!preview || updating}>
              {copied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
              {copied ? "Copied" : "Copy prompt"}
            </button>
            <button className="btn btn-quiet" onClick={onReset}>Clear the form</button>
          </div>
        </>
      )}
      {!filled && error && <p className="error" role="alert">{error}</p>}
      <p className="note" aria-live="polite">
        {undo ? <>{undo.message} <button className="link" onClick={onUndo}>Undo</button></>
          : copied ? "Copied. Paste it into Midjourney, Nano Banana, ChatGPT or Flux. It is also saved below."
            : filled ? <span className="kbd-hint">Tip: Ctrl+Enter copies it from anywhere on the page.</span> : ""}
      </p>
    </>
  );
}

function RealismCheck({ realism, enabled, filled, layers }: {
  realism: Preview["realism"]; enabled: boolean; filled: boolean; layers: string[];
}) {
  const missing = new Set(realism?.missing ?? []);
  const live = enabled && Boolean(realism);
  // One order everywhere (band, legend, explanation): hue order, so neighbouring gels blend cleanly.
  const ordered = [...layers].sort((a, b) => HUE_ORDER.indexOf(a) - HUE_ORDER.indexOf(b));
  const score = live ? realism!.score : 0;
  const note = !filled ? "This counts how many of the eight things a real photo has are in your prompt."
    : !enabled ? "Real-photo details are off, so nothing is added and nothing is counted."
      : !realism ? "Counting…"
        : realism.score === 8
          ? `Your words covered ${realism.before} of the 8. The builder added the other ${8 - realism.before}.`
          : `Your prompt covers ${realism.score} of the 8.`;
  return (
    <section className="check-row" aria-label="Realism check">
      <p className="score num" aria-label={`${score} of 8 realism layers`}>{score}<small>/8</small></p>
      {/* Gels laid on a light box: each covered layer is a translucent strip overlapping the next. */}
      <div className="spectrum" aria-hidden="true">
        {ordered.map((layer, i) => (
          <span key={layer} className={"strip g-" + layer + (live && !missing.has(layer) ? " on" : "")}
            style={{ ["--i" as string]: i }} />))}
      </div>
      <ol className="strip-names">
        {ordered.map((layer) => {
          const on = live && !missing.has(layer);
          return (
            <li key={layer} className={"g-" + layer + (on ? " on" : "")}>
              <span className="dot" aria-hidden="true" />{LAYERS[layer]?.name ?? layer}
              <span className="visually-hidden">{on ? ": covered" : ": not covered"}</span>
            </li>);
        })}
      </ol>
      <p className="check-note">{note}</p>
    </section>
  );
}

function HowItWorks() {
  return (
    <section className="how" id="how" aria-labelledby="how-title">
      <div className="wrap">
        <div className="how-grid">
          <div className="how-text">
            <h2 id="how-title">Why a short prompt looks fake</h2>
            <p>An image tool only knows what you tell it. Type “a cat in an alley” and it has to guess
              the rest: where the light comes from, what camera took it, whether the fur is wet.</p>
            <p>When it guesses, it picks the most average answer. Average light, perfect skin, no dust.
              That smooth, too-clean look is what makes AI pictures easy to spot.</p>
            <p>Think of describing a photo to a photographer over the phone. Say only “a cat in an
              alley” and they would ask you twenty questions. This builder asks them for you and
              writes the answers into the prompt.</p>
          </div>
          <ul className="layers" aria-label="The eight things a real photo has">
            {Object.entries(LAYERS).map(([key, l]) => (
              <li key={key} className={"g-" + key}>
                <span className="swatch" aria-hidden="true" />
                <div><h3>{l.name}</h3><p>{l.text}</p></div>
              </li>))}
          </ul>
        </div>
        <div className="steps">
          <h2>How to use it</h2>
          <ol>
            <li><p><b>Describe the scene.</b> Who or what, what it is doing, and where. A few words each is enough.</p></li>
            <li><p><b>Pick a look, or don’t.</b> Choose a light or a colour if you have one in mind. Auto works well.</p></li>
            <li><p><b>Copy and paste.</b> The score shows which of the eight layers are covered. Paste the prompt into Midjourney, Nano Banana, ChatGPT or Flux.</p></li>
          </ol>
        </div>
      </div>
    </section>
  );
}

function RecentPrompts({ saved, onOpen, onClear }: { saved: Saved[]; onOpen: (s: Saved) => void; onClear: () => void }) {
  return (
    <section className="recent" aria-labelledby="recent-title">
      <div className="wrap">
        <div className="recent-head">
          <h2 id="recent-title">Your saved prompts</h2>
          {saved.length > 0 && <button className="link" onClick={onClear}><Trash2 size={14} aria-hidden="true" /> Clear the list</button>}
        </div>
        {saved.length === 0 ? (
          <p className="muted">Every prompt you copy is saved here, in this browser only. Click one to open it again and change it.</p>
        ) : (
          <ol className="recent-list">
            {saved.map((s) => (
              <li key={s.id}>
                <button className="recent-row" onClick={() => onOpen(s)}>
                  <span className="recent-subject">{s.subject}</span>
                  <span className="recent-score num">{s.score === null ? "No details added" : `${s.score}/8`}</span>
                  <span className="recent-when num">{when(s.created)}</span>
                </button>
              </li>))}
          </ol>
        )}
      </div>
    </section>
  );
}
