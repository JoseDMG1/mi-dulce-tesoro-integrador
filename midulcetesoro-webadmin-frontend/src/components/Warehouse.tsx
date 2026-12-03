import { useEffect, useState } from 'react';
import { Droplets, Thermometer, Radio } from 'lucide-react';
import { localDateTime, operation } from '../services/operations';

type Reading = { measuredAt: string; temperature: number; humidity: number; decision: string };
type WarehouseState = {
  sensor: string;
  area: string;
  online: boolean;
  current: Reading | null;
  limits: { temperature: number; humidity: number };
  readings: Reading[];
};

function Trend({ readings, unit, field, threshold }: {
  readings: Reading[]; unit: string; field: 'temperature' | 'humidity'; threshold: number;
}) {
  const low = Math.min(threshold - 1, ...readings.map(row => row[field])) - 1;
  const high = Math.max(threshold + 1, ...readings.map(row => row[field])) + 1;
  const scaleY = (value: number) => 124 - (value - low) / (high - low) * 106;
  const x = (index: number) => 5 + index / Math.max(readings.length - 1, 1) * 350;
  const points = readings.map((row, index) => `${x(index)},${scaleY(row[field])}`).join(' ');
  return (
    <>
      <svg viewBox="0 0 405 138" role="img" aria-label={`Tendencia de ${unit}, límite ${threshold}`} className="w-full text-brand-brown">
        <line x1="5" x2="355" y1={scaleY(threshold)} y2={scaleY(threshold)} stroke="#b6532c" strokeDasharray="5 4" />
        <text x="360" y={scaleY(threshold) + 4} fill="#80381e" fontSize="11">{threshold} {unit}</text>
        <polyline points={points} fill="none" stroke="currentColor" strokeWidth="2" />
        {readings.length > 0 && <circle cx={x(readings.length - 1)} cy={scaleY(readings[readings.length - 1][field])} r="4" fill="currentColor" />}
      </svg>
      {readings.length > 1 && <div className="flex justify-between gap-2 text-xs text-text-light">
        <span>{localDateTime(readings[0].measuredAt)}</span>
        <span>{localDateTime(readings[readings.length - 1].measuredAt)}</span>
      </div>}
    </>
  );
}

export default function Warehouse() {
  const [data, setData] = useState<WarehouseState>();
  const [connectionError, setConnectionError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    async function update() {
      try {
        setData(await operation<WarehouseState>('/warehouse', controller.signal));
        setConnectionError(false);
      } catch {
        if (!controller.signal.aborted) setConnectionError(true);
      } finally {
        if (!controller.signal.aborted) timer = setTimeout(update, 5_000);
      }
    }
    void update();
    return () => { controller.abort(); clearTimeout(timer); };
  }, []);

  const current = data?.current;
  const alert = current?.decision === 'Solicitar inspección';
  const online = data?.online && !connectionError;

  return (
    <section className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
      <h1 className="mb-2 text-3xl font-bold text-brand-brown">Monitoreo del almacén</h1>
      <div className="mb-6 flex flex-wrap items-center gap-3 text-sm text-text-light">
        <span className="inline-flex items-center gap-2"><Radio className="h-4 w-4" /> Sensor {data?.sensor ?? 'TH-01'}</span>
        <span className={online ? 'font-semibold text-green-700' : 'font-semibold text-amber-800'} role="status">
          {online ? 'En línea' : connectionError || data ? 'Lectura no disponible en tiempo real' : 'Consultando lecturas…'}
        </span>
        {current && <span>Última lectura {localDateTime(current.measuredAt)} · hora de Lima</span>}
      </div>
      {current && <div className={`mb-6 rounded-xl border p-4 ${alert ? 'border-orange-300 bg-orange-50' : 'border-green-200 bg-green-50'}`}>
        <p className="font-semibold">{online ? current.decision : 'Último estado registrado · ' + current.decision}</p>
        <p className="mt-1 text-sm">Solicita inspección al superar {data.limits.temperature} °C o {data.limits.humidity} % HR.</p>
      </div>}
      {data && current && <>
        <div className="grid gap-5 md:grid-cols-2">
          {([
            { field: 'temperature', label: 'Temperatura', unit: '°C', icon: Thermometer },
            { field: 'humidity', label: 'Humedad relativa', unit: '% HR', icon: Droplets },
          ] as const).map(({ field, label, unit, icon: Icon }) => (
            <article className="rounded-xl border border-border bg-white p-5 shadow-sm" key={field}>
              <h2 className="flex items-center gap-2 font-semibold text-brand-brown"><Icon className="h-5 w-5" /> {label}</h2>
              <p className="my-3 text-3xl font-bold tabular-nums">{current[field].toFixed(1)} <span className="text-lg">{unit}</span></p>
              <Trend readings={data.readings} unit={unit} field={field} threshold={data.limits[field]} />
            </article>
          ))}
        </div>
        <div className="mt-6 overflow-auto rounded-xl border border-border bg-white p-5">
          <h2 className="mb-3 font-semibold text-brand-brown">Últimas lecturas</h2>
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b"><th className="py-2">Hora de Lima</th><th>Temperatura</th><th>Humedad</th><th>Decisión</th></tr></thead>
            <tbody>{data.readings.slice(-10).reverse().map(row => (
              <tr key={row.measuredAt} className="border-b"><td className="py-2">{localDateTime(row.measuredAt)}</td>
                <td>{row.temperature.toFixed(1)} °C</td><td>{row.humidity.toFixed(1)} % HR</td><td>{row.decision}</td></tr>
            ))}</tbody>
          </table>
        </div>
      </>}
    </section>
  );
}
