import { useEffect, useState } from 'react';
import { closingCsv, command, localDateTime, operation, operationError, soles } from '../services/operations';

type Summary = { period: string; salesCents: number; expensesCents: number; balanceCents: number; tickets: number; version: string };
type Version = {
  id: string; status: 'draft' | 'approved' | 'rejected'; createdAt: string; reviewedAt: string | null;
  observation: string | null; analysis: string; analysisSource: string; snapshot: Summary;
};
type CloseState = { approved: { snapshot: Summary; observation: string; approvedAt: string; draftId: string } | null; versions: Version[] };

const statuses = { draft: 'Pendiente', approved: 'Aprobado', rejected: 'Rechazado' };
const button = 'rounded-lg border border-brand-brown px-4 py-2 text-sm font-semibold disabled:opacity-50';
const primary = button + ' bg-brand-brown text-white';

export default function MonthlyClosing() {
  const thisMonth = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima', year: 'numeric', month: '2-digit' }).format(new Date()).slice(0, 7);
  const [period, setPeriod] = useState(thisMonth);
  const [state, setState] = useState<CloseState>();
  const [selected, setSelected] = useState('');
  const [observation, setObservation] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!period) return;
    const controller = new AbortController();
    operation<CloseState>(`/closing/${period}`, controller.signal)
      .then(setState).catch(err => { if (!controller.signal.aborted) setError(operationError(err)); });
    return () => controller.abort();
  }, [period]);

  const version = state?.versions.find(row => row.id === selected) ?? state?.versions[0];
  const approved = state?.approved;
  const facts = version?.snapshot ?? approved?.snapshot;

  async function run(action: string, task: () => Promise<void>) {
    setBusy(action);
    setError('');
    try { await task(); } catch (err) { setError(operationError(err)); } finally { setBusy(''); }
  }

  async function refresh(id?: string) {
    setState(await operation<CloseState>(`/closing/${period}`));
    if (id) setSelected(id);
  }

  async function review(action: 'approved' | 'rejected') {
    if (!version) return;
    const label = action === 'approved' ? 'Aprobar cierre' : 'Rechazar borrador';
    if (action === 'approved' && !window.confirm(`¿Aprobar el cierre de ${period}?`)) return;
    await run(label, async () => {
      await command(`/closing/${period}/drafts/${version.id}/review`, { action, observation });
      setObservation('');
      await refresh(version.id);
    });
  }

  return (
    <section className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
      <h1 className="mb-2 text-3xl font-bold text-brand-brown">Cierre mensual</h1>
      <p className="mb-6 text-sm text-text-light">Consolida ventas y gastos, revisa el borrador y deja constancia de tu decisión.</p>
      <div className="rounded-xl border border-border bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-end gap-3">
          <label className="grid gap-1 text-sm font-semibold">Período
            <input aria-label="Período" type="month" className="rounded-lg border border-border px-3 py-2" value={period} max={thisMonth} disabled={!!busy}
              onChange={event => {
                setPeriod(event.target.value); setState(undefined); setSelected(''); setObservation(''); setError('');
              }} />
          </label>
          <button type="button" className={primary} disabled={!!busy || !state || !!approved}
            onClick={() => void run('Generando borrador…', async () => {
              const draft = await command<{ id: string }>(`/closing/${period}/drafts`);
              await refresh(draft.id);
            })}>Generar borrador</button>
          {approved && <button type="button" className={button} disabled={!!busy}
            onClick={() => void run('Descargando…', () => closingCsv(period))}>Descargar CSV aprobado</button>}
        </div>
        {busy && <p role="status" className="mt-3 text-sm">{busy}</p>}
        {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
        {approved && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-900">
          Cierre aprobado el {localDateTime(approved.approvedAt)} · versión {approved.draftId.slice(0, 8)} · {approved.observation}
        </p>}
      </div>

      {state && !facts && <p className="mt-5 text-sm text-text-light">Aún no hay borradores para el período.</p>}
      {facts && <div className="mt-5 grid gap-3 sm:grid-cols-4">
        {[
          ['Ventas', soles(facts.salesCents)], ['Gastos', soles(facts.expensesCents)],
          ['Saldo operativo', soles(facts.balanceCents)], ['Tickets', facts.tickets],
        ].map(([label, value]) => <div key={label} className="rounded-xl border border-border bg-white p-4">
          <p className="text-sm text-text-light">{label}</p><p className="text-xl font-bold text-brand-brown">{value}</p>
        </div>)}
      </div>}

      {version && <div className="mt-5 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <article className="rounded-xl border border-border bg-white p-5">
          <h2 className="font-semibold text-brand-brown">Versión {version.id.slice(0, 8)} · {statuses[version.status]}</h2>
          <p className="my-2 text-xs text-text-light">Generada {localDateTime(version.createdAt)} · fuente del análisis {version.analysisSource}</p>
          <p className="whitespace-pre-line text-sm">{version.analysis}</p>
          {version.observation && <p className="mt-3 text-sm">Observación · {version.observation}</p>}
          {version.status === 'draft' && !approved && <>
            <label className="mt-4 grid gap-1 text-sm font-semibold">
              Observación de revisión
              <textarea rows={3} maxLength={500} value={observation} disabled={!!busy}
                onChange={event => setObservation(event.target.value)} className="rounded-lg border border-border p-2 font-normal" />
            </label>
            <div className="mt-3 flex flex-wrap gap-2">
              <button className={primary} disabled={!!busy || !observation.trim()} onClick={() => void review('approved')}>Aprobar cierre</button>
              <button className={button} disabled={!!busy || !observation.trim()} onClick={() => void review('rejected')}>Rechazar borrador</button>
            </div>
          </>}
        </article>
        <article className="rounded-xl border border-border bg-white p-5">
          <h2 className="mb-3 font-semibold text-brand-brown">Historial de versiones</h2>
          <ul className="grid gap-2 text-sm">{state?.versions.map(row => <li key={row.id}>
            <button type="button" disabled={!!busy} aria-pressed={row.id === version.id}
              className={`w-full rounded-lg border border-border p-2 text-left ${row.id === version.id ? 'bg-cream' : ''}`}
              onClick={() => { setSelected(row.id); setObservation(''); setError(''); }}>
              {row.id.slice(0, 8)} · {statuses[row.status]}<br />{localDateTime(row.createdAt)}
            </button>
          </li>)}</ul>
        </article>
      </div>}
    </section>
  );
}
