import mongoose from 'mongoose';

// ---------- MongoDB Connection ----------
export async function connectDB() {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
        throw new Error('MONGODB_URI is missing in .env file');
    }

    await mongoose.connect(uri);

    console.log('MongoDB connected successfully');
}

// ---------- User Schema ----------
const UserSchema = new mongoose.Schema({
    email: {
        type: String,
        unique: true,
        required: true,
        lowercase: true,
        trim: true
    },
    password_hash: {
        type: String,
        required: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    role: {
        type: String,
        default: 'fan',
        enum: ['fan', 'admin']
    },
    created_at: {
        type: Number,
        default: () => Date.now()
    }
}, { versionKey: false });

// ---------- Ball Schema ----------
const BallSchema = new mongoose.Schema({
    match_id: {
        type: String,
        index: true
    },
    seq: {
        type: Number,
        required: true
    },
    innings: Number,
    over_no: Number,
    ball_in_over: Number,
    runs: Number,
    extras: {
        type: Number,
        default: 0
    },
    extra_type: String,
    wicket: {
        type: Number,
        default: 0
    },
    wicket_type: String,
    batter: String,
    bowler: String,
    commentary: String,
    created_at: {
        type: Number,
        default: () => Date.now()
    }
}, { versionKey: false });

BallSchema.index({ match_id: 1, seq: 1 }, { unique: true });

// ---------- Match Schema ----------
const MatchSchema = new mongoose.Schema({
    _id: String,
    title: String,
    status: {
        type: String,
        default: 'live'
    },
    innings: {
        type: Number,
        default: 1
    },
    runs: {
        type: Number,
        default: 0
    },
    wickets: {
        type: Number,
        default: 0
    },
    legal_balls: {
        type: Number,
        default: 0
    },
    target: Number,
    created_at: {
        type: Number,
        default: () => Date.now()
    }
}, { versionKey: false });

// ---------- Prediction Schema ----------
const PredictionSchema = new mongoose.Schema({
    match_id: String,
    user_id: String,
    innings: Number,
    over_no: Number,
    bucket: String,
    scored: {
        type: Number,
        default: 0
    },
    points: {
        type: Number,
        default: 0
    },
    created_at: {
        type: Number,
        default: () => Date.now()
    }
}, { versionKey: false });

PredictionSchema.index({ match_id: 1, user_id: 1, innings: 1, over_no: 1 }, { unique: true });

// ---------- Chat Schema ----------
const ChatSchema = new mongoose.Schema({
    match_id: {
        type: String,
        index: true
    },
    user_id: String,
    user_name: String,
    text: String,
    created_at: {
        type: Number,
        default: () => Date.now()
    }
}, { versionKey: false });

// ---------- Export Models ----------
export const User = mongoose.model('User', UserSchema);
export const Ball = mongoose.model('Ball', BallSchema);
export const Match = mongoose.model('Match', MatchSchema);
export const Prediction = mongoose.model('Prediction', PredictionSchema);
export const Chat = mongoose.model('Chat', ChatSchema);