import {
  displayLetter,
  type GameState,
  MAX_GUESSES,
  type Mark,
  TOAST_LOADING,
  TOAST_TOO_SHORT,
  WORD_LENGTH,
} from "./game/game";
import { KEY_ROWS } from "./game/keyboard";
import { resultCopy } from "./game/result";
import { hardLine, type Stats, summarise } from "./game/stats";
import { reportUrl } from "./report";

export type Handlers = { onKey: (key: string) => void; onSendWord: (input: string) => void };

// The end sheet: "pending" while the last tile settles, "open", then "dismissed" (the board
// stays visible and a new-Puzzle button replaces the keyboard). The Meaning is null when the
// Solution has none, or until definitions.json arrives.
// `overlay` is the one sheet open over the board and end sheet, if any: the abandon-Puzzle
// question over a Puzzle in progress, the stats snapshot, or the how-to-play sheet and the
// about sheet reached from it, and the send-a-word sheet: a word form, then (once the word
// passed) the link to share. `input` and `error` keep a rejected word on screen.
export type Overlay =
  // `sent` marks the question asked because a link arrived over a Puzzle in progress.
  | { kind: "confirm"; sent?: boolean }
  | { kind: "stats"; stats: Stats }
  | { kind: "how" }
  | { kind: "about" }
  | { kind: "send"; input: string; error: string | null; link: string | null };
export type EndView = {
  sheet: "pending" | "open" | "dismissed";
  meaning: string | null;
  overlay: Overlay | null;
};

// Reveal timing. Tiles pop one after another (index 0 is the rightmost tile in RTL),
// and each tile takes its colour halfway through its own pop.
const STEP_MS = 280;
const POP_MS = 500;
const SWAP_MS = 250;
const REDUCED_FADE_MS = 150;
const WIN_STEP_MS = 80;

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// How long input stays locked while a Guess is revealed.
export function revealDuration(): number {
  return reducedMotion() ? REDUCED_FADE_MS : (WORD_LENGTH - 1) * STEP_MS + POP_MS;
}

// When the current win was first drawn: a redraw picks the bounce up where it was.
let won: { solution: string; at: number } | null = null;

function winElapsed(solution: string): number {
  if (won?.solution !== solution) won = { solution, at: performance.now() };
  return performance.now() - won.at;
}

type Row = { word: string; marks?: readonly (Mark | undefined)[]; reveal?: boolean; shake?: boolean; win?: number };

function tile(letter: string, index: number, row: Row): string {
  const text = letter ? displayLetter(letter, index) : "";
  const mark = row.marks?.[index];
  // Empty tiles carry no information, so screen readers skip them.
  const ariaAttrs = letter ? `role="img" aria-label="${describe(text, mark)}"` : 'aria-hidden="true"';
  const delay = reducedMotion() ? 0 : index * STEP_MS;
  if (row.reveal) {
    // The mark class is added mid-pop by startReveal; until then the tile looks like a typed one.
    return `<div class="tile filled reveal" style="--d:${delay}ms" data-mark="${mark}" ${ariaAttrs}>${text}</div>`;
  }
  const state = mark ?? (letter ? "filled" : "");
  const bounce = row.win !== undefined;
  const cls = bounce ? `${state} win` : state;
  const style = bounce ? ` style="--d:${index * WIN_STEP_MS - (row.win ?? 0)}ms"` : "";
  return `<div class="tile ${cls}"${style} ${ariaAttrs}>${text}</div>`;
}

function board(state: GameState, revealing: boolean): string {
  const rows: string[] = [];
  const lastGuess = state.guesses.length - 1;
  for (let r = 0; r < MAX_GUESSES; r++) {
    const guess = state.guesses[r];
    const typing = r === state.guesses.length;
    const row: Row = {
      word: guess?.word ?? (typing ? state.current : ""),
      marks: guess?.marks,
      reveal: revealing && r === lastGuess,
      shake: typing && state.toast === TOAST_TOO_SHORT,
      win: !revealing && state.status === "won" && r === lastGuess ? winElapsed(state.solution) : undefined,
    };
    const tiles = Array.from({ length: WORD_LENGTH }, (_, i) => tile(row.word[i] ?? "", i, row));
    rows.push(`<div class="row${row.shake ? " shake" : ""}">${tiles.join("")}</div>`);
  }
  return rows.join("");
}

function lives(spent: number): string {
  return Array.from({ length: MAX_GUESSES }, (_, i) => `<i${i < spent ? ' class="spent"' : ""}></i>`).join("");
}

function startReveal(root: HTMLElement): void {
  const instant = reducedMotion();
  root.querySelectorAll<HTMLElement>(".tile.reveal").forEach((el, i) => {
    setTimeout(() => el.classList.add(el.dataset.mark!), instant ? 0 : i * STEP_MS + SWAP_MS);
  });
}

const icon = (paths: string, size = 22) =>
  `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const CROSS = '<path d="M6 6l12 12M18 6 6 18"/>';
const BACKSPACE = '<path d="M9 5h11a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H9l-6.5-7z"/><path d="m11.5 9.5 5 5m0-5-5 5"/>';

const HELP =
  '<circle cx="12" cy="12" r="9.5"/><path d="M9.2 9.3a2.9 2.9 0 1 1 4.2 2.6c-.9.5-1.4 1-1.4 2"/><path d="M12 17.3h.01"/>';
const SEND = '<path d="M21 3 10.5 13.5"/><path d="M21 3l-6.5 18-4-7.5L3 9.5z"/>';
const BARS = '<path d="M5 20v-7M12 20V5M19 20v-10"/>';
const AGAIN = '<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v4.5h-4.5"/>';

const action = (key: string, label: string, paths: string) =>
  `<button class="icon" data-key="${key}">${icon(paths)}<span>${label}</span></button>`;

// Visible text of the special keys. Enter's text is its accessible name; the Backspace icon needs a spoken one.
const KEY_LABEL: Record<string, string> = { enter: "שליחה", backspace: icon(BACKSPACE) };
const KEY_NAME: Record<string, string> = { backspace: "מחיקה" };

// Screen-reader names for a Mark.
const MARK_NAME: Record<Mark, string> = { correct: "נכון", present: "במקום אחר", absent: "לא במילה" };

function describe(letter: string, mark?: Mark): string {
  if (!letter) return "ריק";
  return mark ? `${letter}, ${MARK_NAME[mark]}` : letter;
}

function keyboard(state: GameState): string {
  return KEY_ROWS.map((row) => {
    const keys = row.map((k) => {
      const label = KEY_NAME[k] ?? KEY_LABEL[k] ?? describe(k, state.keys[k]);
      return `<button class="key ${state.keys[k] ?? ""}" data-key="${k}" aria-label="${label}">${KEY_LABEL[k] ?? k}</button>`;
    });
    return `<div class="kb-row">${keys.join("")}</div>`;
  }).join("");
}

// Visible text of the Solution, with sofit letters restored.
const solutionText = (state: GameState) => [...state.solution].map(displayLetter).join("");

function announcement(state: GameState): string {
  if (state.status === "playing") return "";
  const { headline, sub } = resultCopy(state.status, state.guesses.length);
  return sub ? `${headline} ${sub}` : `${headline} המילה הייתה: ${solutionText(state)}`;
}

// Every sheet is shown in the one modal dialog, with (unless `closable` is false) a close button.
// `dismiss` is the key sent by that button, a backdrop tap, Esc and the back gesture; "stay" means
// only the sheet's own buttons answer. `title` is the heading the dialog is labelled by, with id `id`.
type Shell = {
  id: string;
  title: string;
  dismiss: string;
  cls?: string;
  role?: "dialog" | "alertdialog";
  closable?: boolean;
};

type Sheet = { id: string; cls: string; role: string; dismiss: string; html: string };

function sheet({ id, title, dismiss, cls = "", role = "dialog", closable = true }: Shell, content: string): Sheet {
  const close = closable
    ? `<button class="sheet-close" data-key="${dismiss}" aria-label="סגירה">${icon(CROSS, 20)}</button>`
    : "";
  return { id, cls, role, dismiss, html: `${close}<h2 id="${id}">${title}</h2>${content}` };
}

const SENT_LINE = "חידה שנשלחה אליך";

// Over a link, only the two buttons answer: a stray tap on the backdrop must not lose the sent word.
function abandonDialog(sent = false): Sheet {
  const title = sent ? "לפתוח את החידה שנשלחה?" : "להתחיל חידה חדשה?";
  return sheet(
    { id: "confirm-title", title, dismiss: sent ? "stay" : "close", role: "alertdialog", closable: false },
    `<p class="sheet-sub">החידה הנוכחית תיחשב כהפסד.</p>
      <button class="new-puzzle" data-key="abandon">${sent ? "כן, לפתוח" : "כן, חידה חדשה"}</button>
      <button class="secondary" data-key="close">להמשיך לשחק</button>`,
  );
}

// Whether the share sheet exists here; otherwise the button copies the link.
export const canShare = () => typeof navigator.share === "function";

function sendSheet({ input, error, link }: Extract<Overlay, { kind: "send" }>, loading: boolean): Sheet {
  const title = { id: "send-title", title: "שליחת מילה", dismiss: "close" };
  if (link) {
    return sheet(
      title,
      `<p class="sheet-sub">הקישור מוכן. מי שיפתח אותו יקבל חידה עם המילה שנבחרה.</p>
      <input class="send-input link-field" type="text" readonly dir="ltr" value="${escapeHtml(link)}" aria-label="הקישור" />
      <button class="new-puzzle" data-key="share">${canShare() ? "שיתוף" : "העתקת הקישור"}</button>
      <button class="secondary" data-key="send-again">מילה אחרת</button>`,
    );
  }
  const message = loading ? TOAST_LOADING : error;
  return sheet(
    title,
    `<form class="send-form">
        <p class="sheet-sub">מילה בת חמש אותיות, והקישור מוכן לשליחה.</p>
        <input class="send-input" type="text" name="word" value="${escapeHtml(input)}" lang="he" dir="rtl" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="המילה לשליחה" ${loading ? "disabled" : ""} />
        <p class="send-error" role="alert">${message ?? ""}</p>
        <button class="new-puzzle" type="submit" ${loading ? "disabled" : ""}>יצירת קישור</button>
      </form>`,
  );
}

function statsSheet(stats: Stats): Sheet {
  const sum = summarise(stats);
  const tile = (value: number | string, label: string) =>
    `<div class="stat"><b>${value}</b><span>${label}</span></div>`;
  const most = Math.max(1, ...sum.distribution, sum.losses);
  const bar = (label: string, count: number, lost = false) =>
    `<div class="dist-row"><span>${label}</span><div class="dist-bar${lost ? " lost" : ""}" style="width:${Math.max(8, (count / most) * 100)}%">${count}</div></div>`;
  return sheet(
    { id: "stats-title", title: "הסטטיסטיקה שלי", dismiss: "close" },
    `<div class="stat-tiles">
        ${tile(sum.played, "חידות")}${tile(`${sum.winRate}%`, "אחוז הצלחה")}${tile(sum.streak, "רצף נוכחי")}${tile(sum.bestStreak, "רצף שיא")}
      </div>
      <div class="dist" role="group" aria-label="התפלגות הצלחות לפי מספר ניחושים">
        ${sum.distribution.map((n, i) => bar(String(i + 1), n)).join("")}${bar(`<span role="img" aria-label="הפסד">${icon(CROSS, 14)}</span>`, sum.losses, true)}
      </div>
      <p class="sheet-sub">${hardLine(stats)}</p>`,
  );
}

// Meanings are third-party text and go into innerHTML, so markup characters are escaped.
const escapeHtml = (text: string) =>
  text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

const SOURCE_URL = "https://github.com/nimrodo/best-heb-wordle";

// Example words are stored in normal form like every other letter; tile() restores the sofit.
const EXAMPLES: { word: string; index: number; mark: Mark; text: string }[] = [
  { word: "ספרימ", index: 0, mark: "correct", text: "האות ס במילה, ובמקום הנכון." },
  { word: "ילדימ", index: 1, mark: "present", text: "האות ל במילה, אבל במקום אחר." },
  { word: "פרחימ", index: 2, mark: "absent", text: "האות ח לא במילה." },
];

function exampleRow({ word, index, mark }: (typeof EXAMPLES)[number]): string {
  const marks = Array.from({ length: word.length }, (_, i) => (i === index ? mark : undefined));
  const tiles = [...word].map((letter, i) => tile(letter, i, { word, marks }));
  return `<div class="row example-row">${tiles.join("")}</div>`;
}

function howToPlaySheet(sent: boolean): Sheet {
  return sheet(
    { id: "help-title", title: "איך משחקים", dismiss: "close", cls: "help" },
    `${sent ? `<p class="sheet-sub">${SENT_LINE}</p>` : ""}
      <ul class="rules">
        <li>לנחש את המילה הנסתרת בשישה ניחושים.</li>
        <li>כל ניחוש הוא מילה אמיתית בת חמש אותיות.</li>
        <li>אחרי כל ניחוש, האריחים מראים כמה קרוב הוא.</li>
      </ul>
      ${EXAMPLES.map((e) => `<div class="example">${exampleRow(e)}<p>${e.text}</p></div>`).join("")}
      <p class="sheet-note"><span class="hard-badge">מילה קשה</span> מילה נדירה יותר, והיא מסומנת מעל הלוח.</p>
      <button class="new-puzzle" data-key="close">הבנתי, מתחילים</button>
      <button class="link" data-key="about">אודות</button>`,
  );
}

function aboutSheet(): Sheet {
  return sheet(
    { id: "about-title", title: "אודות", dismiss: "close", cls: "about" },
    `<p class="sheet-sub">קוד המקור פתוח ברישיון AGPL-3.0:<br><a href="${SOURCE_URL}" target="_blank" rel="noopener">github.com/nimrodo/best-heb-wordle</a></p>
      <ul class="credits">
        <li>רשימת המילים: Hspell</li>
        <li>שכיחות המילים: OpenSubtitles (CC BY-SA)</li>
        <li>הפירושים: ויקימילון העברי (CC BY-SA)</li>
      </ul>
      <button class="secondary" data-key="how">חזרה להסבר</button>`,
  );
}

const MEANING_CREDIT = "מקור: ויקימילון";

function endSheet(state: GameState, meaning: string | null): Sheet | null {
  if (state.status === "playing") return null;
  const { headline, sub } = resultCopy(state.status, state.guesses.length);
  const solutionTiles = [...state.solution]
    .map((letter, i) => `<div class="tile correct" aria-hidden="true">${displayLetter(letter, i)}</div>`)
    .join("");
  const lost = state.status === "lost";
  return sheet(
    { id: "sheet-title", title: headline, dismiss: "dismiss" },
    `${state.sent ? `<p class="sheet-sub">${SENT_LINE}</p>` : ""}
      ${sub ? `<p class="sheet-sub">${sub}</p>` : ""}
      ${lost ? `<p class="sheet-sub">המילה הייתה:</p>` : ""}
      ${lost ? `<div class="row solution-row" role="img" aria-label="${solutionText(state)}">${solutionTiles}</div>` : ""}
      ${state.hard ? '<span class="hard-badge">מילה קשה</span>' : ""}
      ${meaning ? `<p class="meaning">${escapeHtml(meaning)}</p><p class="credit">${MEANING_CREDIT}</p>` : ""}
      <button class="new-puzzle" data-key="new">חידה חדשה</button>
      <button class="link" data-key="stats">הסטטיסטיקה שלי</button>
      <a class="report" href="${reportUrl(solutionText(state))}" target="_blank" rel="noopener">דיווח על המילה</a>`,
  );
}

// The heart sits outside the app root too, so re-renders do not cut it short.
export function showHeart(): void {
  const heart = document.getElementById("heart")!;
  heart.classList.remove("show");
  void heart.offsetWidth; // restart the animation
  heart.classList.add("show");
  heart.addEventListener("animationend", () => heart.classList.remove("show"), { once: true });
}

const sheetDialog = () => document.getElementById("sheet") as HTMLDialogElement;

// The toast regions outlive re-renders, so screen readers announce each new message instead of
// seeing a fresh element every time. An open sheet makes the page's own region inert.
export function showToast(message: string | null): void {
  const inSheet = sheetDialog().open;
  showIn(document.getElementById(inSheet ? "sheet-toast" : "toast")!, message);
  showIn(document.getElementById(inSheet ? "toast" : "sheet-toast")!, null);
}

function showIn(toast: HTMLElement, message: string | null): void {
  toast.classList.remove("show");
  toast.textContent = message ?? "";
  if (message) {
    void toast.offsetWidth; // restart the fade animation
    toast.classList.add("show");
  }
}

// The end-of-Puzzle result is announced through its own persistent live region; the visible
// sheet is re-rendered, so it cannot be one. Only a change of text is announced.
function announceResult(message: string): void {
  const region = document.getElementById("result")!;
  if (region.textContent !== message) region.textContent = message;
}

function overlaySheet(overlay: Overlay, { loading, sent }: GameState): Sheet {
  switch (overlay.kind) {
    case "confirm":
      return abandonDialog(overlay.sent);
    case "stats":
      return statsSheet(overlay.stats);
    case "how":
      return howToPlaySheet(sent);
    case "about":
      return aboutSheet();
    case "send":
      return sendSheet(overlay, loading);
  }
}

// The safe choice gets focus in the abandon question; the end sheet focuses its new-Puzzle button.
function focusSelector(overlay: Overlay | null): string {
  switch (overlay?.kind) {
    case "confirm":
      return ".secondary";
    case "stats":
      return ".sheet-close";
    case "how":
    case "about":
      return ".new-puzzle, .secondary";
    case "send":
      return "input:not([disabled], [readonly])";
    default:
      return ".new-puzzle";
  }
}

// What a close request on the open sheet sends; null while no sheet should be up.
let dismiss: (() => void) | null = null;
// The header button a keyboard user opened the sheet with, to give focus back to.
let opener: string | null = null;
let wired = false;

function wireDialog(dialog: HTMLDialogElement): void {
  wired = true;
  // Esc and the back gesture: the state decides, and the render closes the dialog.
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    dismiss?.();
  });
  // Some close requests cannot be prevented, so the state catches up (or reopens the sheet).
  dialog.addEventListener("close", () => {
    if (!dialog.open) dismiss?.();
  });
  // A backdrop tap: pressed and released outside the sheet, so a drag out of it does not count.
  const outside = (e: MouseEvent) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pressedOutside = false;
  dialog.addEventListener("pointerdown", (e) => {
    pressedOutside = e.target === dialog && outside(e);
  });
  dialog.addEventListener("click", (e) => {
    if (pressedOutside && e.target === dialog && outside(e)) dismiss?.();
    pressedOutside = false;
  });
}

function bindKeys(container: HTMLElement, onKey: Handlers["onKey"]): void {
  container.querySelectorAll<HTMLButtonElement>("[data-key]").forEach((button) => {
    button.addEventListener("click", () => {
      onKey(button.dataset.key!);
      button.blur();
    });
  });
}

// While a Guess is being revealed the caller passes the state from before it, with that
// Guess's row marked as revealing: the keys, lives and end sheet only catch up afterwards.
export function render(
  root: HTMLElement,
  state: GameState,
  view: EndView,
  handlers: Handlers,
  revealing = false,
): void {
  const spent = state.guesses.length - (revealing ? 1 : 0);
  if (state.status === "playing") won = null;
  const focused = document.activeElement;
  const focusedKey =
    focused instanceof HTMLElement && focused.matches(":focus-visible") ? (focused.dataset.key ?? null) : null;
  root.innerHTML = `
    <header><div class="lives" aria-hidden="true">${lives(spent)}</div><h1>וורדל</h1><nav>${action("how", "איך משחקים", HELP)}${action("send", "שליחת מילה", SEND)}${action("stats", "סטטיסטיקה", BARS)}${state.status === "playing" ? action("new", "חידה חדשה", AGAIN) : ""}</nav></header>
    <div class="hard-slot">${state.hard ? '<span class="hard-badge">מילה קשה</span>' : ""}${state.sent && state.guesses.length === 0 ? `<span>${SENT_LINE}</span>` : ""}</div>
    <div class="board">${board(state, revealing)}</div>
    ${view.sheet === "dismissed" ? '<button class="new-puzzle bar" data-key="new">חידה חדשה</button>' : `<div class="keyboard">${keyboard(state)}</div>`}`;
  bindKeys(root, handlers.onKey);
  announceResult(announcement(state));
  if (revealing) startReveal(root);

  const dialog = sheetDialog();
  if (!wired) wireDialog(dialog);
  const next = view.overlay
    ? overlaySheet(view.overlay, state)
    : view.sheet === "open"
      ? endSheet(state, view.meaning)
      : null;
  if (next) {
    dialog.className = `sheet ${next.cls}`.trim();
    dialog.setAttribute("role", next.role);
    dialog.setAttribute("aria-labelledby", next.id);
    dialog.setAttribute("closedby", next.dismiss === "stay" ? "none" : "closerequest");
    const content = dialog.querySelector<HTMLElement>(".sheet-body")!;
    content.innerHTML = next.html;
    bindKeys(content, handlers.onKey);
    const form = content.querySelector<HTMLFormElement>("form.send-form");
    form?.addEventListener("submit", (event) => {
      event.preventDefault();
      handlers.onSendWord(form.querySelector("input")!.value);
    });
    dismiss = () => handlers.onKey(next.dismiss);
    if (!dialog.open) {
      opener = focusedKey;
      dialog.showModal();
    }
    // A sheet with nothing to type into falls back to its close button.
    const target = content.querySelector(focusSelector(view.overlay)) ?? content.querySelector(".sheet-close");
    (target as HTMLElement | null)?.focus();
  } else {
    dismiss = null;
    if (dialog.open) dialog.close();
    if (opener) root.querySelector<HTMLElement>(`[data-key="${opener}"]`)?.focus();
    opener = null;
  }
  showToast(state.toast);
}

const LOAD_FAILED = "הטעינה נכשלה";

// Nothing can start without the word lists, so this never resolves: a reload is the way on.
export function showLoadError(root: HTMLElement): Promise<never> {
  root.innerHTML = `<div class="boot" role="alert"><p>${LOAD_FAILED}</p><button class="new-puzzle">לנסות שוב</button></div>`;
  root.querySelector("button")!.addEventListener("click", () => location.reload());
  return new Promise(() => {});
}
