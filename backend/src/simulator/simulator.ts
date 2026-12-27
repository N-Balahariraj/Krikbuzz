import type { ball, match } from "./store.js";
import { notifyWicket } from "./push.js";

import { newMatch, newBall, pick } from "./store.js";
import saveMatch, { clearLiveMatch, getLastSeq, scoreOver } from "./matchRepository.js";
import sql from "../config/dbConfig.js";
import { commentate } from "../ai/commentry.js";

class Simulator{
    startSeq: number;     
    seq: number;         
    overs: number;
    liveMatch: match;
    balls: ball[];
    
    constructor(startSeq: number, seq: number, overs: number){
        this.startSeq = startSeq || 1;
        this.seq = seq || 0;
        this.overs = overs;
        this.liveMatch = newMatch(overs);
        this.balls = [];
    }
    
    free_hit: boolean = false;
    legal_balls: number = 0;
    inning_no: number = 1;
    overSum: number = 0;
    gameOver: boolean = false;

    private applyBall () {
      let ball: ball = newBall()
      const { kind, runs } = pick();
      const legal = kind !== "wide" && kind !== "no-ball";
      const wicket = kind === "wicket" && !this.free_hit;
    
      if(this.inning_no == 1){
        this.liveMatch.inning_1_runs += runs;
        if(wicket) this.liveMatch.inning_1_wickets += 1;
      }
      else{
        this.liveMatch.inning_2_runs += runs;
        if(wicket) this.liveMatch.inning_2_wickets += 1;
      }
      
        this.balls.push({ 
          ...ball,
          seq: ++this.seq, 
          match_id: this.liveMatch.id + this.startSeq,
          inning_no: this.inning_no, 
          over_no: Math.floor(this.legal_balls / 6) + 1, 
          ball_no: (this.legal_balls % 6) + 1, 
          runs,
          kind, 
          free_hit: this.free_hit  
        });

      if (legal){ 
        this.legal_balls++;
        this.free_hit = false;
      }
      else if (kind === "no-ball") this.free_hit = true;
      
      const {total_overs, inning_1_wickets, inning_1_runs, target, inning_2_wickets, inning_2_runs} = this.liveMatch
      const inning1Done = this.inning_no === 1 && (inning_1_wickets === 10 || this.legal_balls === total_overs * 6);
      const inning2Done = this.inning_no === 2 && (inning_2_wickets === 10 || this.legal_balls === total_overs * 6 || inning_2_runs >= target);
      
      this.overSum += runs;
      const lastBall = this.balls.at(-1);
      const overEnd = legal && this.legal_balls % 6 === 0;
      if(lastBall && (overEnd || inning1Done || inning2Done)){
        let bucket = "6-10";
        if(this.overSum >= 0 && this.overSum <= 5)
            bucket = "0-5";
        else if(this.overSum > 10)
            bucket = "11+";
        scoreOver(this.inning_no, lastBall.over_no, bucket)
        this.overSum = 0;
     }

      if(inning1Done){
        this.free_hit = false;
        this.legal_balls = 0;
        this.inning_no = 2;
        this.liveMatch.target = inning_1_runs + 1;
      }
      if (inning2Done) this.endMatch();
    }

    nextOver(): { innings: number; over: number } | null {
        const last = this.balls.at(-1);

        // nothing bowled yet
        if (!last) return { innings: 1, over: 1 };

        const inningsDone = this.inning_no !== last.inning_no || last.over_no === this.liveMatch.total_overs;

        if (!inningsDone) return { innings: last.inning_no, over: last.over_no + 1 };

        return last.inning_no === 1 ? { innings: 2, over: 1 } : null;
    }

    endMatch(){
        this.free_hit = false;
        this.legal_balls = 0;
        this.inning_no = 1;
        this.gameOver = true;
        this.liveMatch.id += this.startSeq;
        this.liveMatch.status = 'dead';
        this.liveMatch.last_seq = this.seq;
    }
    
    async replay(since: number) {
        const dead = await sql`SELECT * FROM Balls WHERE seq > ${since} ORDER BY seq`;
        const live = this.balls.filter((b) => b.seq > since);
        return [...dead, ...live].map((b) => ({ type: "ball", ...b, match_id: "demo" }));
    }
    
    startSimulator (broadcast: (msg: object) => void) {
      setInterval(() => {
        if (this.gameOver) {
          saveMatch(this.liveMatch, this.balls);
          this.liveMatch = newMatch(this.overs);
          this.balls = [];
          this.gameOver = false;
          this.startSeq = this.seq + 1;
        }

        this.applyBall();
        const ball = {
            type: 'ball', 
            ...(this.balls.at(-1)), 
            match_id: 'demo'
        };
        const lastBall = this.balls.at(-1)!;
        if (lastBall.kind === 'wicket' && !lastBall.free_hit) 
          notifyWicket(`Wicket! Over ${lastBall.over_no}.${lastBall.ball_no}`);
        broadcast(ball);
        commentate(lastBall, broadcast)
      }, 2500); 
    }
}

// Clear the cache, after server restart
await clearLiveMatch();

// Continue the seq from last match, after server restart
const last_seq = await getLastSeq();

export const simulator = new Simulator(last_seq+1, last_seq, 10); 