import { leerBitacora } from './practica.js';

const card = document.getElementById('card');
const join = document.getElementById('join');
const nav = document.createElement('p');
nav.className = 'rutas-practica';
const shared = new URLSearchParams(location.search).get('sala') === '1';
nav.innerHTML = `<a href="${shared ? './' : './?sala=1'}">${shared ? 'Práctica individual' : 'Sala compartida'}</a>
 · <a href="guiada.html">Recorrido guiado</a> · <button type="button">Ver bitácora</button>`;
join.after(nav);
nav.querySelector('button').onclick = () => {
  const section = document.createElement('section');
  const heading = document.createElement('h2');
  heading.textContent = 'Bitácora de práctica';
  const list = document.createElement('ul');
  const records = leerBitacora();
  for (const record of records) {
    const row = document.createElement('li');
    row.textContent = `${record.turno} · ${record.temperatura} °C · ${record.humedad} % HR · ${record.decision} · ${record.intentos} intento(s) · ${record.modo}`;
    list.append(row);
  }
  if (!records.length) list.textContent = 'Aún no hay rondas firmadas.';
  section.append(heading, list);
  card.querySelector('section')?.remove();
  card.append(section);
};
