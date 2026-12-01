import { useCallback, useEffect, useRef, useState } from 'react';
import { applyRemoteSet, getAssumptions, resetAssumptions, subscribeAssumptions } from './Assumptions';

/* التحكم عن بُعد عبر PeerJS: اتصال مباشر جهاز بجهاز، بلا قاعدة بيانات.
   الخادم العام لـPeerJS يستعمل لتبادل معرّف الاتصال فقط؛ الرسائل لا تحوي بيانات شخصية. */
export const REMOTE_PATH = '/remote';
/* كود رباعي أرقام (1000–9999) لسهولة الكتابة على الجوال */
export const newCode = () => String(1000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 9000));
export const peerIdOf = (code: string) => `musnad-pitch-${code.trim().toUpperCase()}`;
const CK = 'musnad.pitch.remoteCode';

export type HostState = { type: 'state'; index: number; playing: boolean; titles: string[]; ids: string[]; total: number; a: ReturnType<typeof getAssumptions> };
export type RemoteMsg = { type: 'hello' } | { type: 'next' } | { type: 'prev' } | { type: 'toggle' } | { type: 'go'; n: number } | { type: 'set'; key: string; value: unknown } | { type: 'reset' };

type Ctl = { index: number; playing: boolean; titles: string[]; ids: string[]; total: number; go: (n: number) => void; next: () => void; prev: () => void; toggle: () => void };

export function useRemoteHost(ctl: Ctl) {
  const [code, setCode] = useState(() => { try { const c = sessionStorage.getItem(CK); return c && /^\d{4}$/.test(c) ? c : newCode(); } catch { return newCode(); } });
  const [status, setStatus] = useState<'connecting' | 'ready' | 'error'>('connecting');
  const [peers, setPeers] = useState(0);
  const conns = useRef(new Set<any>());
  const ref = useRef(ctl); ref.current = ctl;

  const snap = useCallback((): HostState => ({ type: 'state', index: ref.current.index, playing: ref.current.playing, titles: ref.current.titles, ids: ref.current.ids, total: ref.current.total, a: getAssumptions() }), []);
  const broadcast = useCallback(() => { const m = snap(); conns.current.forEach((c) => { try { c.open && c.send(m); } catch { /* ignore */ } }); }, [snap]);

  useEffect(() => {
    try { sessionStorage.setItem(CK, code); } catch { /* ignore */ }
    let peer: any; let dead = false; let tries = 0; let timer: any;
    const free = () => { try { peer?.destroy(); } catch { /* ignore */ } };
    window.addEventListener('pagehide', free);
    const start = async () => {
      try {
        const { Peer } = await import('peerjs');
        if (dead) return;
        free();
        peer = new Peer(peerIdOf(code));
        peer.on('open', () => setStatus('ready'));
        peer.on('error', (e: any) => {
          if (e?.type === 'unavailable-id') {
            // الكود ما زال محجوزًا من تحميل سابق للصفحة: نعيد المحاولة بنفس الكود قبل تغييره
            if (++tries <= 8) { setStatus('connecting'); timer = setTimeout(start, 1500); } else setCode(newCode());
          } else setStatus('error');
        });
        peer.on('disconnected', () => { try { peer.reconnect(); } catch { /* ignore */ } });
        peer.on('connection', (c: any) => {
          conns.current.add(c); setPeers(conns.current.size);
          const hi = () => { try { c.send(snap()); } catch { /* ignore */ } };
          if (c.open) hi(); else c.on('open', hi);
          c.on('data', (m: RemoteMsg) => {
            const x = ref.current;
            if (!m || typeof m !== 'object') return;
            if (m.type === 'hello') { try { c.send(snap()); } catch { /* ignore */ } } else if (m.type === 'next') x.next(); else if (m.type === 'prev') x.prev(); else if (m.type === 'toggle') x.toggle();
            else if (m.type === 'go' && Number.isInteger(m.n)) x.go(m.n);
            else if (m.type === 'set') applyRemoteSet(m.key, m.value);
            else if (m.type === 'reset') resetAssumptions();
          });
          const drop = () => { conns.current.delete(c); setPeers(conns.current.size); };
          c.on('close', drop); c.on('error', drop);
        });
      } catch { setStatus('error'); }
    };
    start();
    return () => { dead = true; clearTimeout(timer); window.removeEventListener('pagehide', free); conns.current.clear(); setPeers(0); free(); };
  }, [code, snap]);

  useEffect(() => { broadcast(); }, [ctl.index, ctl.playing, broadcast]);
  useEffect(() => { const t = setInterval(broadcast, 3000); return () => clearInterval(t); }, [broadcast]);
  useEffect(() => subscribeAssumptions(broadcast), [broadcast]);
  return { code, status, peers };
}

/* جهة الجوال: نُنشئ اتصال PeerJS فور فتح الصفحة (أثناء كتابة الكود)، فيبدأ الربط لحظة إدخال الرقم الرابع */
export function useRemoteClient() {
  const [state, setState] = useState<HostState | null>(null);
  const [status, setStatus] = useState<'idle' | 'connecting' | 'connected' | 'error'>('idle');
  const conn = useRef<any>(null); const peer = useRef<any>(null); const target = useRef('');
  const retry = useRef<any>(null); const ready = useRef<Promise<any> | null>(null);

  const getPeer = useCallback(() => {
    if (!ready.current) ready.current = (async () => {
      const { Peer } = await import('peerjs');
      const p = new Peer(); peer.current = p;
      await new Promise<void>((res) => { p.on('open', () => res()); });
      p.on('error', () => { if (!target.current) return; setStatus('connecting'); clearTimeout(retry.current); retry.current = setTimeout(open, 1000); });
      return p;
    })();
    return ready.current;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const open = useCallback(() => {
    const p = peer.current; if (!p || !target.current) return;
    try { conn.current?.close(); } catch { /* ignore */ }
    const c = p.connect(peerIdOf(target.current), { reliable: true });
    conn.current = c; setStatus('connecting');
    const hello = () => { try { c.open && c.send({ type: 'hello' }); } catch { /* ignore */ } };
    let timer: any;
    c.on('open', () => { setStatus('connected'); hello(); timer = setInterval(hello, 1000); });
    c.on('data', (m: HostState) => { if (m?.type === 'state') { setState(m); clearInterval(timer); } });
    c.on('close', () => clearInterval(timer));
    const lost = () => { if (conn.current !== c) return; setStatus('connecting'); clearTimeout(retry.current); retry.current = setTimeout(open, 800); };
    c.on('close', lost); c.on('error', lost);
  }, []);

  const connect = useCallback(async (code: string) => {
    target.current = code; setStatus('connecting');
    await getPeer(); open();
  }, [getPeer, open]);

  const send = useCallback((m: RemoteMsg) => { try { conn.current?.open && conn.current.send(m); } catch { /* ignore */ } }, []);
  const disconnect = useCallback(() => {
    target.current = ''; clearTimeout(retry.current);
    const c = conn.current; conn.current = null; try { c?.close(); } catch { /* ignore */ }
    setState(null); setStatus('idle');
  }, []);
  useEffect(() => { getPeer(); return () => { clearTimeout(retry.current); try { peer.current?.destroy(); } catch { /* ignore */ } }; }, [getPeer]);
  return { state, status, connect, send, setState, disconnect };
}
