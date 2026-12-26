const BASE =
    import.meta.env.VITE_API_URL || ''; // vite proxy handles /api

export function getToken() {
    return localStorage.getItem('kb_token');
}
export function setAuth(token, user) {
    if (token) {
        localStorage.setItem('kb_token', token);
        localStorage.setItem('kb_user', JSON.stringify(user));
    } else {
        localStorage.removeItem('kb_token');
        localStorage.removeItem('kb_user');
    }
}
export function getUser() {
    try { return JSON.parse(localStorage.getItem('kb_user')); } catch { return null; }
}

async function req(path, opts = {}) {
    const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(BASE + path, {...opts, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(data.error || 'request failed'), { status: res.status, data });
    return data;
}

export const api = {
    signup: (body) => req('/api/auth/signup', { method: 'POST', body: JSON.stringify(body) }),
    login: (body) => req('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
    matches: () => req('/api/matches'),
    balls: (id, since = 0) => req(`/api/matches/${id}/balls?since=${since}`),
    predict: (id, body) => req(`/api/matches/${id}/predictions`, { method: 'POST', body: JSON.stringify(body) }),
    leaderboard: (id) => req(`/api/matches/${id}/leaderboard`),
    chat: (id, text) => req(`/api/matches/${id}/chat`, { method: 'POST', body: JSON.stringify({ text }) }),
    ask: (id, question) => req(`/api/matches/${id}/ask`, { method: 'POST', body: JSON.stringify({ question }) }),
};