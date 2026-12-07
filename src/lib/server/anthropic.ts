import type Anthropic from "@anthropic-ai/sdk";

// Ein Ort für das verwendete Modell, damit ein Modellwechsel nur hier
// passiert und nicht in jeder Route einzeln.
//
// Seit 07.12.2026 Claude Opus 5.5 (vorher claude-sonnet-4-5, von Anthropic
// am 30.11.2026 abgeschaltet). Bei Opus 5.5 denkt das Modell immer vor der
// Antwort nach; das lässt sich nicht abschalten, nur über
// `output_config.effort` dosieren. Die Denk-Tokens zählen bei `max_tokens`
// mit und werden als Ausgabe-Tokens abgerechnet – deshalb haben beide
// Routen großzügigere Limits als zu Sonnet-4.5-Zeiten.
// Nicht zulässig bei Opus 5.5: temperature/top_p/top_k, vorbefüllte
// Assistenten-Antwort, tool_choice "any"/"tool", thinking "disabled".
export const KI_MODELL = "claude-opus-5-5";

// Fügt alle Textblöcke einer Modellantwort zusammen. Denkblöcke (Typ
// "thinking") werden dabei bewusst übergangen.
export function textAusAntwort(content: Anthropic.ContentBlock[]): string {
  return content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("\n");
}
