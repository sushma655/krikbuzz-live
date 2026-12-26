// Pure scoring helpers — legal balls only, buckets, prediction scoring.

export function isLegal(ball) {
    return !ball.extra_type || !['wide', 'noball'].includes(ball.extra_type);
}

export function bucketOfOver(runsInOver) {
    if (runsInOver >= 0 && runsInOver <= 5) return '0-5';
    if (runsInOver >= 6 && runsInOver <= 10) return '6-10';
    return '11+';
}

export function pointsFor(predicted, actual) {
    if (predicted === actual) return 10;
    const order = ['0-5', '6-10', '11+'];
    const a = order.indexOf(predicted);
    const b = order.indexOf(actual);
    if (a >= 0 && b >= 0 && Math.abs(a - b) === 1) return 3;
    return 0;
}

export function computeScorecard(balls) {
    let runs = 0,
        wickets = 0,
        legalBalls = 0;
    for (const b of balls) {
        runs += b.runs + (b.extras || 0);
        wickets += b.wicket ? 1 : 0;
        if (isLegal(b)) legalBalls += 1;
    }
    const overs = Math.floor(legalBalls / 6) + '.' + (legalBalls % 6);
    const runRate = legalBalls ? (runs / (legalBalls / 6)).toFixed(2) : '0.00';
    return { runs, wickets, legalBalls, overs, runRate };
}