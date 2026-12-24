"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight, Pause, Play } from "lucide-react";
import { AppIcon } from "@/components/ui/app-icon";
import type { HeroDemo } from "@/lib/hero-demos";
import { cn } from "@/lib/utils";

/** id, legend, and width in quarter key units (4 is a normal key). */
type Key = [id: string, legend: string, width?: number];

const letters = (row: string): Key[] =>
  Array.from(row, (letter) => [letter, letter.toUpperCase()]);

const ROWS: Key[][] = [
  [
    ["tab", "tab", 6],
    ...letters("qwertyuiop"),
    ["[", "["],
    ["]", "]"],
    ["\\", "\\"],
  ],
  [
    ["capslock", "caps", 7],
    ...letters("asdfghjkl"),
    [";", ";"],
    ["'", "'"],
    ["enter", "return", 7],
  ],
  [
    ["shift", "⇧", 9],
    ...letters("zxcvbnm"),
    [",", ","],
    [".", "."],
    ["/", "/"],
    ["shift-right", "⇧", 9],
  ],
  [
    ["fn", "fn"],
    ["ctrl", "⌃"],
    ["opt", "⌥"],
    ["cmd", "⌘", 5],
    ["space", "", 16],
    ["cmd-right", "⌘", 5],
    ["opt-right", "⌥"],
    ["left", "←"],
    ["up", "↑"],
    ["down", "↓"],
    ["right", "→"],
  ],
];

const CODE_TO_KEY: Record<string, string> = {
  Tab: "tab",
  BracketLeft: "[",
  BracketRight: "]",
  Backslash: "\\",
  CapsLock: "capslock",
  Semicolon: ";",
  Quote: "'",
  Enter: "enter",
  ShiftLeft: "shift",
  ShiftRight: "shift-right",
  Comma: ",",
  Period: ".",
  Slash: "/",
  ControlLeft: "ctrl",
  ControlRight: "ctrl",
  AltLeft: "opt",
  AltRight: "opt-right",
  MetaLeft: "cmd",
  MetaRight: "cmd-right",
  Space: "space",
  ArrowLeft: "left",
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowRight: "right",
};

function keyFromCode(code: string): string | undefined {
  return code.startsWith("Key")
    ? code.slice(3).toLowerCase()
    : CODE_TO_KEY[code];
}

/** The keys the visitor is holding on their own keyboard, outside text fields. */
function useHeldKeys(): Set<string> {
  const [held, setHeld] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    const release = () => setHeld((keys) => (keys.size ? new Set() : keys));
    const onKeyDown = (event: KeyboardEvent) => {
      const key = keyFromCode(event.code);
      if (
        !key ||
        (event.target instanceof HTMLElement &&
          event.target.closest("input,textarea,select,[role=dialog]"))
      )
        return;
      setHeld((keys) => (keys.has(key) ? keys : new Set(keys).add(key)));
    };
    const onKeyUp = (event: KeyboardEvent) => {
      // macOS sends no keyup for keys released while ⌘ is down.
      if (event.key === "Meta") return release();
      const key = keyFromCode(event.code);
      if (!key) return;
      setHeld((keys) => {
        if (!keys.has(key)) return keys;
        const next = new Set(keys);
        next.delete(key);
        return next;
      });
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", release);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", release);
    };
  }, []);

  return held;
}

const LEGENDS = new Map(
  ROWS.flat().map(([id, legend]) => [id, legend] as const),
);
const DEMO_INTERVAL_MS = 3200;
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeToReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** Lays out the title, the current demo shortcut, and the keyboard it plays on. */
export function HeroKeyboard({
  demos,
  children,
}: {
  demos: HeroDemo[];
  children: React.ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const [playChoice, setPlaying] = useState<boolean | null>(null);
  const reducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => true,
  );
  const playing = playChoice ?? !reducedMotion;
  const held = useHeldKeys();
  const demo = demos[index];

  useEffect(() => {
    if (!playing || demos.length < 2) return;
    const timer = window.setInterval(
      () => setIndex((current) => (current + 1) % demos.length),
      DEMO_INTERVAL_MS,
    );
    return () => window.clearInterval(timer);
  }, [playing, demos.length]);

  // The visitor's own keys take over from the demo while they type.
  const lit = held.size ? held : new Set(demo?.keys);

  return (
    <>
      <div className="grid gap-6 md:grid-cols-[1.25fr_1fr] md:items-end md:gap-10">
        {children}
        {demo && (
          <div className="min-w-0 md:justify-self-end">
            <Link
              href={demo.href}
              className="group flex min-h-17 items-center gap-3 md:min-w-88"
            >
              <AppIcon
                icon={demo.icon}
                appName={demo.appName}
                size="md"
                priority
                className="size-12 rounded-xl [&_img]:object-contain"
              />
              <span className="min-w-0 flex-1">
                <span className="block text-sm">{demo.appName}</span>
                <span className="line-clamp-2 font-display text-lg leading-tight sm:text-xl font-semibold group-hover:underline">
                  {demo.title}
                </span>
              </span>
              <span className="flex shrink-0 gap-1" aria-hidden="true">
                {demo.keys.map((key) => (
                  <kbd
                    key={key}
                    className="keycap flex h-9 min-w-9 items-center justify-center px-1.5 text-lg sm:h-10 sm:min-w-10 leading-none"
                  >
                    {LEGENDS.get(key) ?? key}
                  </kbd>
                ))}
              </span>
            </Link>
            <div className="mt-3 flex items-center gap-1 sm:gap-1.5">
              {demos.map((item, itemIndex) => (
                <button
                  key={item.href}
                  type="button"
                  aria-label={`Show a ${item.appName} shortcut`}
                  aria-pressed={itemIndex === index}
                  onClick={() => {
                    setIndex(itemIndex);
                    setPlaying(false);
                  }}
                  className={cn(
                    "flex size-9 items-center justify-center rounded-lg border-2 border-transparent transition-opacity",
                    itemIndex === index
                      ? "border-field-foreground"
                      : "opacity-75 hover:opacity-100",
                  )}
                >
                  <AppIcon
                    icon={item.icon}
                    appName={item.appName}
                    className="size-6 rounded-md [&_img]:object-contain"
                  />
                </button>
              ))}
              <button
                type="button"
                aria-label={playing ? "Pause examples" : "Play examples"}
                onClick={() => setPlaying(!playing)}
                className="flex size-9 items-center justify-center rounded-lg hover:bg-field-foreground/10"
              >
                {playing ? (
                  <Pause className="size-4" aria-hidden="true" />
                ) : (
                  <Play className="size-4" aria-hidden="true" />
                )}
              </button>
              <Link
                href={demo.href}
                aria-label={`See all ${demo.appName} shortcuts`}
                className="ml-auto inline-flex items-center gap-1.5 text-sm font-medium hover:underline"
              >
                See all
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}
      </div>
      <div aria-hidden="true" className="mt-7 md:mt-9">
        {/* Phones show the left hand at a readable size and crop the rest. */}
        <div className="@container w-[178%] sm:w-[125%] md:w-full">
          <div className="board">
            {ROWS.flat().map(([id, legend, width = 4]) => (
              <div
                key={id}
                className="board-key"
                style={{ gridColumn: `span ${width}` }}
                data-word={/^[a-z]{2,}$/.test(legend) ? "" : undefined}
                data-lit={lit.has(id) ? "" : undefined}
              >
                <div className="board-cap">
                  <div className="board-face">{legend}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
