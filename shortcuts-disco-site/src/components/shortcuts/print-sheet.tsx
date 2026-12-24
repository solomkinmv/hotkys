"use client";

import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { ShortcutMethod } from "@/components/shortcuts/shortcut-method";
import type { Platform, Section } from "@/lib/model/internal/internal-models";

const COLUMN_COUNT = 3;

/** Puts each section, in order, into the column that is shortest so far. */
export function splitIntoColumns<T extends Pick<Section, "hotkeys">>(
  sections: T[],
  columnCount = COLUMN_COUNT,
): T[][] {
  const columns = Array.from({ length: columnCount }, () => ({
    rows: 0,
    sections: [] as T[],
  }));
  for (const section of sections) {
    const shortest = columns.reduce((a, b) => (b.rows < a.rows ? b : a));
    shortest.sections.push(section);
    // A heading and the gap below a section take about three rows.
    shortest.rows += section.hotkeys.length + 3;
  }
  return columns.map((column) => column.sections);
}

/**
 * True once the page has been printed. It stays true, because Safari can fire
 * `afterprint` while its print preview still redraws the page.
 */
export function usePrintSheet(): boolean {
  const [requested, setRequested] = useState(false);
  useEffect(() => {
    // The browser takes its snapshot right after this event, so render now.
    const prepare = () => flushSync(() => setRequested(true));
    window.addEventListener("beforeprint", prepare);
    return () => window.removeEventListener("beforeprint", prepare);
  }, []);
  return requested;
}

/**
 * The cheat sheet as it prints. The columns are floats: Safari ignores CSS
 * columns in print, and floats can continue on the next page.
 */
export function PrintSheet({
  sections,
  platforms,
}: {
  sections: Section[];
  platforms?: Platform[];
}) {
  return (
    <div className="print-sheet" data-testid="print-sheet">
      {splitIntoColumns(sections).map((column, columnIndex) => (
        <div key={columnIndex} className="print-column">
          {column.map((section) => (
            <section key={section.title}>
              {section.hotkeys.map((shortcut, index) => (
                <div key={index} className="print-line">
                  {index === 0 && <h2>{section.title}</h2>}
                  <div className="print-row">
                    <span>{shortcut.title}</span>
                    <ShortcutMethod
                      shortcut={shortcut}
                      platforms={platforms}
                      compact
                    />
                  </div>
                </div>
              ))}
            </section>
          ))}
        </div>
      ))}
    </div>
  );
}
