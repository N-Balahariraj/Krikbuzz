import { askGemini, COMMENTARY_MODELS } from "../config/gemini.js";
import type { ball } from "../simulator/store.js";
import { hasViewers } from "../websocket/hub.js";

// A ready-made line for any ball. No AI, so it can't fail.
function templateLine(b: ball): string {
    const at = `Over ${b.over_no}, ball ${b.ball_no}:`;
    if (b.kind === "wide") return `${at} wide ball.`;
    if (b.kind === "no-ball") return `${at} no-ball, free hit coming up.`;
    if (b.kind === "wicket") {
        return b.free_hit ? `${at} not out, it's a free hit!` : `${at} OUT! A wicket falls.`;
    }
    if (b.runs === 0) return `${at} dot ball.`;
    if (b.runs === 4) return `${at} FOUR!`;
    if (b.runs === 6) return `${at} SIX!`;
    return `${at} ${b.runs} ${b.runs === 1 ? "run" : "runs"}.`;
}

export function commentate(b: ball, broadcast: (msg: object) => void): void {
    // seq tells the frontend which ball this line belongs to
    const send = (text: string) => broadcast({ type: "commentary", seq: b.seq, text });

    // Only big moments are worth an AI call
    const bigMoment =
        (b.kind === "run" && (b.runs === 4 || b.runs === 6)) ||
        (b.kind === "wicket" && !b.free_hit);

    if (!bigMoment || !hasViewers()) return send(templateLine(b));

    const event = b.kind === "wicket" ? "a wicket" : `a ${b.runs === 4 ? "four" : "six"}`;
    const prompt = `Write one short, lively cricket commentary line.
Event: ${event}, over ${b.over_no}, ball ${b.ball_no}.
Don't add names, scores, shot types or anything else not given. Reply with the line only.`;

    // No await: the simulator carries on while Gemini writes
    askGemini(prompt, COMMENTARY_MODELS)
        .then(text => send(text.trim()))
        .catch(() => send(templateLine(b)));
}