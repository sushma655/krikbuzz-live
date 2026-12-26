import { Match, Ball, Prediction, User } from './db.js';
import { isLegal, bucketOfOver, pointsFor } from './scoring.js';
import { generateCommentary } from './ai.js';
import { broadcastBall, broadcastLeaderboard } from './realtime.js';
import { rawBroadcastBall } from './realtime-ws.js';

const BATTERS = ['Rohit', 'Virat', 'Gill', 'Pant', 'Surya', 'Hardik', 'Jadeja'];
const BOWLERS = ['Bumrah', 'Shami', 'Siraj', 'Kuldeep', 'Axar'];
const WICKET_TYPES = ['caught', 'bowled', 'lbw', 'run out'];
const DEMO_ID = 'demo';

let seqCounter = 0;
let overRuns = 0;
let currentOver = 0;
let legalInOver = 0;
let simulatorReady = false;

const rnd = (n) => Math.floor(Math.random() * n);

function pickOutcome() {
    const r = Math.random();
    if (r < 0.35) return { runs: 0 };
    if (r < 0.6) return { runs: 1 };
    if (r < 0.72) return { runs: 2 };
    if (r < 0.78) return { runs: 3 };
    if (r < 0.9) return { runs: 4 };
    if (r < 0.96) return { runs: 6 };
    return { runs: 0, wicket: true };
}

export async function ensureDemoMatch() {
    const existing = await Match.findById(DEMO_ID).lean();
    if (!existing) {
        await Match.create({
            _id: DEMO_ID,
            title: 'India vs Australia — Live Demo',
            status: 'live',
            innings: 1,
            runs: 0,
            wickets: 0,
            legal_balls: 0,
        });
        seqCounter = 0;
        currentOver = 0;
        legalInOver = 0;
        overRuns = 0;
    } else {
        // always sync from DB max seq — avoids E11000 duplicate
        const last = await Ball.findOne({ match_id: DEMO_ID })
            .sort({ seq: -1 })
            .lean();
        seqCounter = last ?.seq || 0;
        if (last) {
            currentOver = last.over_no;
            legalInOver = last.ball_in_over;
            if (isLegal(last) && last.ball_in_over >= 6) {
                currentOver += 1;
                legalInOver = 0;
            }
        }
    }
}

async function scoreOverPredictions(matchId, innings, overNo, runsInOver) {
    const actual = bucketOfOver(runsInOver);
    const preds = await Prediction.find({
        match_id: matchId,
        innings,
        over_no: overNo,
        scored: 0,
    });
    for (const p of preds) {
        p.scored = 1;
        p.points = pointsFor(p.bucket, actual);
        await p.save();
    }
    if (preds.length) {
        broadcastLeaderboard(matchId, await getLeaderboardRows(matchId));
    }
}

export async function getLeaderboardRows(matchId) {
    const rows = await Prediction.aggregate([
        { $match: { match_id: matchId } },
        {
            $group: {
                _id: '$user_id',
                points: { $sum: '$points' },
                correct: { $sum: { $cond: [{ $gt: ['$points', 0] }, 1, 0] } },
            },
        },
        { $match: { $or: [{ points: { $gt: 0 } }, { correct: { $gt: 0 } }] } },
        { $sort: { points: -1, correct: -1 } },
        { $limit: 50 },
    ]);

    const userIds = rows.map((r) => r._id);
    const users = await User.find({ _id: { $in: userIds } }).lean();
    const map = new Map(users.map((u) => [String(u._id), u.name]));

    return rows.map((r) => ({
        userId: r._id,
        name: map.get(String(r._id)) || 'Fan',
        points: r.points,
        correct: r.correct,
    }));
}

async function emitOneBall() {
    if (!simulatorReady) return;
    const matchId = DEMO_ID;
    const match = await Match.findById(matchId).lean();
    if (!match) return;

    const outcome = pickOutcome();
    seqCounter += 1;
    const seq = seqCounter;

    if (legalInOver >= 6) {
        currentOver += 1;
        legalInOver = 0;
        overRuns = 0;
    }
    const ballInOver = legalInOver + 1;
    const batter = BATTERS[rnd(BATTERS.length)];
    const bowler = BOWLERS[rnd(BOWLERS.length)];
    const wicketType = outcome.wicket ?
        WICKET_TYPES[rnd(WICKET_TYPES.length)] :
        null;

    let ballDoc;
    try {
        ballDoc = await Ball.create({
            match_id: matchId,
            seq,
            innings: match.innings,
            over_no: currentOver,
            ball_in_over: ballInOver,
            runs: outcome.runs,
            extras: 0,
            extra_type: null,
            wicket: outcome.wicket ? 1 : 0,
            wicket_type: wicketType,
            batter,
            bowler,
            commentary: null,
        });
    } catch (e) {
        if (e.code === 11000) {
            // sync seqCounter with DB and skip this tick
            const last = await Ball.findOne({ match_id: matchId })
                .sort({ seq: -1 })
                .lean();
            seqCounter = last ?.seq || 0;
            return;
        }
        throw e;
    }

    const legal = isLegal(ballDoc);
    await Match.updateOne({ _id: matchId }, {
        $inc: {
            runs: outcome.runs,
            wickets: outcome.wicket ? 1 : 0,
            legal_balls: legal ? 1 : 0,
        },
    });

    if (legal) {
        legalInOver += 1;
        overRuns += outcome.runs;
    }

    broadcastBall(matchId, ballDoc);
    rawBroadcastBall(matchId, ballDoc);

    if (legal && legalInOver === 6) {
        await scoreOverPredictions(matchId, match.innings, currentOver, overRuns);
    }

    const state = {
        runs: match.runs + outcome.runs,
        wickets: match.wickets + (outcome.wicket ? 1 : 0),
    };
    generateCommentary(ballDoc, state)
        .then(async(text) => {
            await Ball.updateOne({ _id: ballDoc._id }, { $set: { commentary: text } });
            const updated = {...ballDoc.toObject(), commentary: text };
            broadcastBall(matchId, updated);
            rawBroadcastBall(matchId, updated);
        })
        .catch(() => {});
}

export async function startSimulator() {
    await ensureDemoMatch();
    simulatorReady = true;
    console.log('Simulator ready. seqCounter =', seqCounter);
    setInterval(() => {
        emitOneBall().catch((e) => console.error('sim error', e));
    }, 2000);
}