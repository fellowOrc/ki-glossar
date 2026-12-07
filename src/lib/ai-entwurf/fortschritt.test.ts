import { describe, expect, it } from "vitest";
import {
  erstelleFortschrittsmelder,
  FORMULIEREN,
  PLANEN,
  type StreamEreignis,
} from "./fortschritt";

function start(type: string): StreamEreignis {
  return { type: "content_block_start", content_block: { type } };
}

function melde(ereignisse: StreamEreignis[]) {
  const gesendet: { label: string; progress: number }[] = [];
  const verarbeite = erstelleFortschrittsmelder((e) =>
    gesendet.push({ label: e.label, progress: e.progress })
  );
  ereignisse.forEach(verarbeite);
  return gesendet;
}

describe("erstelleFortschrittsmelder", () => {
  it("meldet die Denkphase vor der ersten Suche genau einmal", () => {
    const gesendet = melde([
      start("thinking"),
      { type: "content_block_delta", delta: { type: "thinking_delta" } },
      start("thinking"),
    ]);
    expect(gesendet).toEqual([{ label: PLANEN, progress: 0.08 }]);
  });

  it("übergeht Denkblöcke zwischen den Suchen", () => {
    const gesendet = melde([
      start("thinking"),
      start("server_tool_use"),
      start("web_search_tool_result"),
      start("thinking"),
      start("server_tool_use"),
    ]);
    expect(gesendet.map((g) => g.label)).toEqual([
      PLANEN,
      "Recherchiere Fachquellen im Web …",
      "Suchergebnisse werden ausgewertet …",
      "Recherchiere Fachquellen im Web (Suche 2) …",
    ]);
  });

  it("verhält sich ohne Denkblöcke wie bisher", () => {
    const gesendet = melde([
      start("server_tool_use"),
      start("web_search_tool_result"),
      start("text"),
    ]);
    expect(gesendet.map((g) => g.label)).toEqual([
      "Recherchiere Fachquellen im Web …",
      "Suchergebnisse werden ausgewertet …",
      FORMULIEREN,
    ]);
    [0.25, 0.3, 0.65].forEach((erwartet, i) =>
      expect(gesendet[i].progress).toBeCloseTo(erwartet)
    );
  });

  it("zählt Denk-Deltas nicht als formulierten Text", () => {
    const gesendet = melde([
      start("text"),
      { type: "content_block_delta", delta: { type: "thinking_delta" } },
    ]);
    expect(gesendet).toEqual([{ label: FORMULIEREN, progress: 0.65 }]);
  });
});
