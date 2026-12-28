import { parseCode } from "./code";
import { buildRefactor } from "./refactor";
import { CATEGORY_META } from "../lib/theme";
import { isPatternId } from "./catalog";
import {
  LANGS,
  LEVELS,
  PROGRAM_LANGS,
  isProgramLang,
  type CodeSource,
  type LessonTheory,
  type PatternConfig,
  type PatternDefinition,
  type PatternSnippets,
  type SimStep,
  type Track,
} from "./types";

/** Snippets are teaching material: short enough to read in one glance, including the demo `main`. */
export const MAX_LINES = { code: 40, anti: 28 } as const;

/** Every config the pattern's controls can reach on their own, plus the default. */
export function configVariants(def: PatternDefinition): PatternConfig[] {
  const variants: PatternConfig[] = [def.defaultConfig];
  for (const control of def.controls) {
    if (control.type === "toggle") {
      variants.push({ ...def.defaultConfig, [control.key]: !def.defaultConfig[control.key] });
    } else if (control.type === "select") {
      for (const option of control.options) variants.push({ ...def.defaultConfig, [control.key]: option.value });
    } else if (control.type === "append") {
      const base = def.defaultConfig[control.key];
      const list = Array.isArray(base) ? base : [];
      variants.push({ ...def.defaultConfig, [control.key]: [...list, control.value].slice(-control.max) });
    } else if (control.type === "reset") {
      variants.push({ ...def.defaultConfig, [control.key]: control.to });
    }
  }
  return variants;
}

/** Program listings must carry every step's «tag»; reference tabs (config, CLI) may skip some. */
function programLangs(code: CodeSource) {
  return LANGS.filter((l) => isProgramLang(l) && code[l] !== undefined);
}

function checkSteps(label: string, steps: SimStep[], code: CodeSource | undefined, errors: string[]) {
  if (steps.length === 0) errors.push(`${label}: build() returned no steps`);
  const langs = programLangs(code ?? {});
  const parsed = Object.fromEntries(langs.map((l) => [l, parseCode(code?.[l] ?? "")]));
  steps.forEach((step, i) => {
    const at = `${label} step ${i + 1} "${step.title}"`;
    const ids = new Set(step.nodes.map((n) => n.id));
    for (const lang of langs) {
      if (!step.codeTag || !(step.codeTag in parsed[lang].tags)) errors.push(`${at}: tag «${step.codeTag}» missing in ${lang}`);
    }
    for (const p of step.traffic ?? []) {
      if (!step.edges.some((e) => e.id === p.edgeId)) errors.push(`${at}: traffic on unknown edge "${p.edgeId}"`);
      if ((p.delay ?? 0) < 0 || (p.delay ?? 0) > 1) errors.push(`${at}: traffic delay must be 0–1 packet-durations`);
    }
    if ((step.traffic?.length ?? 0) > 8) errors.push(`${at}: more than 8 traffic packets is visual noise`);
    for (const n of step.nodes) {
      if (n.data.kind !== "group") continue;
      for (const m of n.data.members) if (!ids.has(m)) errors.push(`${at}: group "${n.id}" member "${m}" not on stage`);
    }
    for (const n of step.nodes) {
      if (n.data.kind !== "stack") continue;
      const layerIds = n.data.layers.map((l) => l.id);
      if (new Set(layerIds).size !== layerIds.length) errors.push(`${at}: stack "${n.id}" has duplicate layer ids`);
      if (n.data.layers.length > 7) errors.push(`${at}: stack "${n.id}" has more than 7 layers`);
      if (n.data.spread < 0 || n.data.spread > 1) errors.push(`${at}: stack "${n.id}" spread must be 0–1`);
      if (n.data.focus && !layerIds.includes(n.data.focus)) errors.push(`${at}: stack "${n.id}" focuses unknown layer "${n.data.focus}"`);
    }
    const groups = new Set(step.nodes.filter((n) => n.data.kind === "group").map((n) => n.id));
    for (const e of step.edges) {
      if (groups.has(e.source) || groups.has(e.target)) errors.push(`${at}: edge "${e.id}" touches a group (connect its members instead)`);
    }
    for (const id of step.active) if (!ids.has(id)) errors.push(`${at}: active node "${id}" not on stage`);
    for (const e of step.edges) {
      if (!ids.has(e.source) || !ids.has(e.target)) errors.push(`${at}: edge "${e.id}" dangles`);
    }
    if (step.packet && !step.edges.some((e) => e.id === step.packet?.edgeId)) {
      errors.push(`${at}: packet on unknown edge "${step.packet.edgeId}"`);
    }
    if (!step.narrative.trim()) errors.push(`${at}: empty narrative`);
  });
}

/** Theory is read beside the animation: a few ideas, each short enough for one look. */
export const MAX_THEORY = { ideas: 5, what: 190, picture: 110 } as const;

function checkTheory(def: PatternDefinition, { picture, ideas }: LessonTheory, errors: string[]) {
  const at = `${def.id} theory`;
  if (!picture.trim() || picture.length > MAX_THEORY.picture) errors.push(`${at}: picture needs 1 to ${MAX_THEORY.picture} characters`);
  if (ideas.length < 3 || ideas.length > MAX_THEORY.ideas) errors.push(`${at}: needs 3 to ${MAX_THEORY.ideas} ideas`);
  const shown = new Set(configVariants(def).flatMap((config) => def.build(config)).map((step) => step.codeTag));
  const used = new Set<string>();
  for (const { name, what, on } of ideas) {
    if (what.length > MAX_THEORY.what) errors.push(`${at} "${name}": ${what.length} characters (limit ${MAX_THEORY.what})`);
    if (!on.length) errors.push(`${at} "${name}": no step shows it`);
    for (const tag of on) {
      if (!shown.has(tag)) errors.push(`${at} "${name}": no step is about "${tag}"`);
      if (used.has(tag)) errors.push(`${at} "${name}": "${tag}" already belongs to another idea`);
      used.add(tag);
    }
  }
  // Each mistake points at the idea that is missing there; a step where nothing goes wrong yet has none.
  const mistakes = def.anti.build(def.defaultConfig).flatMap((step) => step.codeTag ?? []);
  if (mistakes.length < 3) errors.push(`${at}: only ${mistakes.length} steps without the pattern point at a missing idea (at least 3)`);
  for (const tag of mistakes) if (!used.has(tag)) errors.push(`${at}: "${tag}" in the version without the pattern belongs to no idea`);
}

function checkListings(track: Track, snippets: PatternSnippets, errors: string[]) {
  for (const [kind, code] of [["code", snippets.code], ["anti", snippets.anti]] as const) {
    // LLD patterns ship all five program languages; HLD lessons need at least two.
    const required = track === "lld" ? PROGRAM_LANGS : [];
    const present = LANGS.filter((l) => code[l] !== undefined);
    for (const lang of required) if (code[lang] === undefined) errors.push(`${kind}.${lang}: missing listing`);
    if (programLangs(code).length < 2) errors.push(`${kind}: needs at least two program languages`);
    for (const lang of present) {
      const src = code[lang] ?? "";
      if (!src.trim()) errors.push(`${kind}.${lang}: empty snippet`);
      const size = parseCode(src).lines.filter((l) => l.trim()).length;
      const limit = kind === "code" ? MAX_LINES.code : MAX_LINES.anti;
      if (size > limit) errors.push(`${kind}.${lang}: ${size} non-empty lines (limit ${limit}) — keep only what the pattern needs`);
      parseCode(src).lines.forEach((line, i) => {
        if (line.includes("«")) errors.push(`${kind}.${lang} line ${i + 1}: malformed «tag» marker`);
      });
    }
  }
}

/** Returns human-readable problems; empty means the pattern is consistent. `snippets` is `null` for a lesson with theory. */
export function validatePattern(def: PatternDefinition, snippets: PatternSnippets | null): string[] {
  const errors: string[] = [];
  const track = CATEGORY_META[def.category].track;
  // AI lessons explain ideas in words; all others show them in code.
  if ((track === "ai") !== !!def.theory || (track === "ai") === !!snippets) errors.push(`${def.id}: ${track === "ai" ? "an AI lesson has theory and no code" : "needs code and no theory"}`);
  if (def.theory) checkTheory(def, def.theory, errors);
  if (snippets) checkListings(track, snippets, errors);
  for (const config of configVariants(def)) {
    const tag = JSON.stringify(config);
    checkSteps(`${def.id} ${tag}`, def.build(config), snippets?.code, errors);
    checkSteps(`${def.id} anti ${tag}`, def.anti.build(config), snippets?.anti, errors);
  }
  // Guide: present, non-trivial, related ids real.
  if (!def.guide) errors.push(`${def.id}: missing guide`);
  else {
    if (def.guide.useWhen.length < 2) errors.push(`${def.id}: guide.useWhen needs at least 2 bullets`);
    if (def.guide.avoidWhen.length < 2) errors.push(`${def.id}: guide.avoidWhen needs at least 2 bullets`);
    if (def.guide.related.length < 2) errors.push(`${def.id}: guide.related needs at least 2 entries`);
    for (const r of def.guide.related) {
      if (!isPatternId(r.id)) errors.push(`${def.id}: guide.related "${r.id}" is not a pattern id`);
      if (r.id === def.id) errors.push(`${def.id}: guide.related points at itself`);
    }
  }
  // Interview card: required for every lesson, with questions for every level.
  if (!def.interview) errors.push(`${def.id}: missing interview card`);
  else {
    const { pitch, followUps, tradeoffs } = def.interview;
    if (!pitch.trim()) errors.push(`${def.id}: interview pitch is empty`);
    for (const level of LEVELS) {
      if (!followUps.some((f) => f.level === level)) errors.push(`${def.id}: interview needs at least 1 ${level} question`);
    }
    if (tradeoffs.length < 2) errors.push(`${def.id}: interview needs at least 2 trade-offs`);
  }
  // Refactor walkthrough: ids resolve, tags exist in the pattern code in every language.
  if (!def.refactor?.length) errors.push(`${def.id}: missing refactor moves`);
  else {
    const problems: string[] = [];
    const steps = buildRefactor(def, def.defaultConfig, problems);
    errors.push(...problems.map((p) => `${def.id} ${p}`));
    checkSteps(`${def.id} refactor`, steps, snippets?.code, errors);
  }
  return [...new Set(errors)];
}
