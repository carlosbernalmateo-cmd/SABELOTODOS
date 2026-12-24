import React, { useEffect, useRef, useState } from 'react';
import { Copy, Loader2, RefreshCw } from 'lucide-react';
import { useUI, SITE } from './ui.jsx';
import { QR } from './Online.jsx';
import * as NET from './net.js';
import { syncOnce, snapshot, seal, newKey, cleanKey, showKey } from './sync.js';

const WHY = { rules: 'Todavía no está activado: faltan por publicar las reglas nuevas en Firebase.', missing: 'Ese código no existe. Revísalo.', big: 'Hay demasiados datos para sincronizar.', busy: 'La nube está ocupada. Inténtalo otra vez.' };
const why = e => WHY[e?.code] || 'No se ha podido conectar. Se reintentará solo.';
let running = null;
function run(ref, set, opts) {
  if (!running) running = syncOnce(ref.current, NET.profileIO, opts).then(f => { if (f) set(f); }).finally(() => { running = null; });
  return running;
}

/* Sincroniza sola: al abrir, al volver a la pestaña y unos segundos después de cada cambio */
export function useSync(st, set) {
  const ref = useRef(st); ref.current = st;
  const code = st.sync?.code;
  useEffect(() => {
    if (!code || NET.backend() !== 'firebase') return;
    const go = () => run(ref, set).catch(() => { });
    go();
    document.addEventListener('visibilitychange', go); window.addEventListener('online', go);
    return () => { document.removeEventListener('visibilitychange', go); window.removeEventListener('online', go); };
  }, [code]);
  useEffect(() => {
    if (!code || !st.sync?.seal || NET.backend() !== 'firebase') return;
    const t = setTimeout(() => { if (seal(snapshot(ref.current)) !== ref.current.sync?.seal) run(ref, set).catch(() => { }); }, 5000);
    return () => clearTimeout(t);
  }, [st]);
}

const hashKey = () => { try { return cleanKey((location.hash.match(/perfil=([A-Za-z0-9-]+)/) || [])[1]); } catch (e) { return ''; } };

export function SyncPanel({ st, set }) {
  const { toast, confirm } = useUI();
  const [typed, setTyped] = useState(() => showKey(hashKey()));
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  const ref = useRef(st); ref.current = st;
  const code = st.sync?.code;
  if (NET.backend() !== 'firebase') return null;
  const link = (c) => `${SITE}#perfil=${c}`;
  // se vincula y se sincroniza de una vez; si falla, se queda como estaba
  const connect = async (c, mustExist) => {
    setBusy(true); setError('');
    const before = ref.current.sync, old = before?.old;
    const sync = { code: c, base: old?.code === c ? old.base : {} };
    try {
      await running?.catch(() => { });
      const f = await syncOnce({ ...ref.current, sync }, NET.profileIO, { mustExist });
      set(s => f({ ...s, sync }));
      if (hashKey()) history.replaceState(null, '', location.pathname);
      toast(mustExist ? 'Dispositivo vinculado.' : 'Código creado.', 'ok');
    } catch (e) { setError(why(e)); }
    setBusy(false);
  };
  const now = async () => { setBusy(true); setError(''); try { await run(ref, set); toast('Todo al día.', 'ok'); } catch (e) { setError(why(e)); } setBusy(false); };
  const unlink = async () => { if (await confirm({ title: 'Desvincular este dispositivo', msg: 'Lo que tienes aquí se queda, pero deja de sincronizarse.', ok: 'Desvincular' })) set(s => ({ ...s, sync: { old: { code: s.sync.code, base: s.sync.base } } })); };
  const copy = async () => { try { await navigator.clipboard.writeText(link(code)); toast('Enlace copiado.', 'ok'); } catch (e) { toast('No se pudo copiar.'); } };
  const btn = 'min-h-11 px-3 rounded-2xl bg-stone-100 dark:bg-white/10 font-semibold flex items-center justify-center gap-2 disabled:opacity-40';
  return <section className="space-y-2">
    <h3 className="font-display text-base font-bold">Móvil y ordenador</h3>
    {code ? <>
      <p className="text-stone-600 dark:text-slate-400">En el otro dispositivo, escanea este QR o escribe el código. Quien lo tenga puede ver y cambiar tu perfil: no lo compartas.</p>
      <div className="flex justify-center"><QR text={link(code)} /></div>
      <div className="text-center font-mono text-lg font-black tracking-wider break-all select-all">{showKey(code)}</div>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={copy} className={btn}><Copy className="w-4 h-4" />Copiar enlace</button>
        <button type="button" onClick={now} disabled={busy} className={btn}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}Sincronizar</button></div>
      <p className="text-xs text-stone-600 dark:text-slate-400">{st.sync.at ? 'Última vez: ' + new Date(st.sync.at).toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''} · <button type="button" onClick={unlink} className="min-h-11 underline">Desvincular</button></p>
    </> : <>
      <p className="text-stone-600 dark:text-slate-400">Para tener el mismo perfil en los dos, sin contraseñas: crea un código en uno y escríbelo en el otro. No se pierde lo que ya hay en ninguno.</p>
      <button type="button" disabled={busy} onClick={() => connect(newKey(), false)} className="w-full min-h-12 rounded-2xl bg-emerald-700 text-white font-bold disabled:opacity-40">{busy ? 'Conectando…' : 'Crear mi código'}</button>
      <div className="flex gap-2">
        <input value={typed} onChange={e => setTyped(showKey(e.target.value))} placeholder="Ya tengo un código" aria-label="Código de mi perfil" autoCapitalize="characters" autoComplete="off" className="flex-1 min-w-0 h-12 px-3 rounded-2xl bg-stone-100 dark:bg-white/10 outline-none focus:ring-2 ring-emerald-400 font-mono font-bold text-base uppercase" />
        <button type="button" disabled={busy || cleanKey(typed).length !== 16} onClick={() => connect(cleanKey(typed), true)} className={btn}>Vincular</button></div>
    </>}
    {error && <p role="alert" className="p-3 rounded-2xl bg-amber-500/10 text-amber-900 dark:text-amber-200">{error}</p>}
  </section>;
}
