import saveMatch, { type ball } from "../utils/saveMatch.js";
import { applyBall, newGame } from "./engine.js";

let state = newGame();
let seq = 0;          // never resets
let startSeq = 1;     // first seq of the current game
let balls: ball[] = [];
let gameOver = false;

export function replay(since: number) {
  const missed = balls.filter((b) => b.seq > since);
  return since > 0 && since < startSeq ? [{ type: "match_start" }, ...missed] : missed;
}

export function startSimulator(broadcast: (msg: object) => void) {
  setInterval(() => {
    if (gameOver) {
      saveMatch('demo', startSeq, seq, balls);
      state = newGame();
      balls = [];
      startSeq = seq + 1;
      broadcast({ type: "match_start" });
    }
    const result = applyBall(state);
    gameOver = result.gameOver;
    const ball = { type: "ball", seq: ++seq, ...result.ball };
    balls.push(ball);
    broadcast(ball);
  }, 2500); // under 3s, so timer delay can't break the rule
}