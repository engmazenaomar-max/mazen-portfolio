// Simple login-attempt limiter (per server instance): 5 wrong passwords => 15 minute lock
const fails = new Map<string, { n: number; t: number }>(), WIN = 15 * 60 * 1000;
export const ipOf = (req: Request) => (req.headers.get('x-forwarded-for') || 'x').split(',')[0].trim();
export const locked = (ip: string) => { const f = fails.get(ip); return !!f && f.n >= 5 && Date.now() - f.t < WIN; };
export const failed = (ip: string) => { const f = fails.get(ip), now = Date.now(); fails.set(ip, !f || now - f.t > WIN ? { n: 1, t: now } : { n: f.n + 1, t: now }); };
export const passed = (ip: string) => { fails.delete(ip); };
