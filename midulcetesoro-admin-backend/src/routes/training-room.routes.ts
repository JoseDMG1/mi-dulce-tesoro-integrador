import { randomUUID } from 'node:crypto';
import { Router } from 'express';

type Player = { id: string; name: string; avatar: string; x: number; y: number; z: number; yaw: number; progress: number }

const json = (body: object, status = 200) => ({ body, status });

function room() {
  const sessions = new Map<string, { player: Player; seen: number }>();
  let service = { called: false, by: '' };
  return (path: string, data: Record<string, unknown>) => {
    if (!data || typeof data !== 'object') return json({ error: 'Solicitud inválida.' }, 400);
    const now = Date.now();
    for (const [token, session] of sessions) {
      if (now - session.seen > 30000) sessions.delete(token);
    }
    if (!sessions.size) service = { called: false, by: '' };
    if (path === '/join') {
      const name = typeof data.name === 'string' ? data.name.trim() : '';
      if (!name || name.length > 20 || (data.avatar !== 'Hombre' && data.avatar !== 'Mujer')) {
        return json({ error: 'Revisa el nombre y el personaje.' }, 400);
      }
      if (sessions.size >= 30) return json({ error: 'La sala está llena.' }, 409);
      const token = randomUUID();
      const player = { id: randomUUID(), name, avatar: data.avatar, x: -2.65, y: 1.62, z: 1.44, yaw: -.4, progress: 0 };
      sessions.set(token, { player, seen: now });
      return json({ token, id: player.id, x: player.x, z: player.z, minZ: -9.3 });
    }

    const session = sessions.get(typeof data.token === 'string' ? data.token : '');
    if (!session) return json({ error: 'Vuelve a entrar a la sala.' }, 410);
    session.seen = now;
    if (path === '/leave') {
      sessions.delete(String(data.token));
      return json({ ok: true });
    }
    if (path === '/service') {
      if (typeof data.called !== 'boolean') return json({ error: 'Indica el estado de la mesa.' }, 400);
      service = { called: data.called, by: session.player.name };
      return json(service);
    }
    for (const key of ['x', 'y', 'z', 'yaw'] as const) {
      const value = data[key];
      if (typeof value === 'number' && Number.isFinite(value)) session.player[key] = value;
    }
    if (typeof data.progress === 'number' && Number.isInteger(data.progress) && data.progress >= 0 && data.progress <= 5) session.player.progress = data.progress;
    return json({ service, players: [...sessions.values()].map(item => item.player) });
  };
}

const router = Router();
const handle = room();
for (const path of ['/join', '/sync', '/leave', '/service']) {
  router.post(path, (req, res) => {
    let data = req.body;
    if (typeof data === 'string') {
      try { data = JSON.parse(data); } catch { data = null; }
    }
    const { body, status } = handle(path, data);
    res.set('Cache-Control', 'no-store').status(status).json(body);
  });
}

export default router;
