import dns from 'node:dns';
dns.setServers(['8.8.8.8', '8.8.4.4']);
import 'dotenv/config';
import express from 'express';
import http from 'http';
import cors from 'cors';
import { connectDB } from './db.js';
import { initRealtime } from './realtime.js';
import { initRawWs } from './realtime-ws.js';
import { startSimulator } from './simulator.js';

import authRoutes from './routes/auth.js';
import matchRoutes from './routes/matches.js';
import predictionRoutes from './routes/predictions.js';
import chatRoutes from './routes/chat.js';
import askRoutes from './routes/ask.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRoutes);
app.use('/api', matchRoutes);
app.use('/api', predictionRoutes);
app.use('/api', chatRoutes);
app.use('/api', askRoutes);

app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: 'internal error' });
});

async function main() {
    await connectDB();
    const server = http.createServer(app);
    initRealtime(server);
    initRawWs(server);
    await startSimulator(); // <-- await kiya

    const PORT = process.env.PORT || 4000;
    server.listen(PORT, () => {
        console.log(`Krikbuzz server listening on http://localhost:${PORT}`);
    });
}

main().catch((e) => {
    console.error('Fatal startup error', e);
    process.exit(1);
});