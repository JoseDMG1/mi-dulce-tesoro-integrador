import { bitacora, decision, guardarRonda, muestras } from './practica.js';

const el = id => document.getElementById(id);
const numero = value => value.toLocaleString('es-PE');

function guia() {
  let paso = 0, turno, intentos = 0;
  const pruebas = new Set();
  function pantalla(titulo, texto, acciones) {
    el('paso').textContent = titulo;
    el('instruccion').textContent = texto;
    el('opciones').replaceChildren();
    for (const [nombre, accion] of acciones) {
      const boton = document.createElement('button');
      boton.type = 'button';
      boton.className = 'borde';
      boton.textContent = nombre;
      boton.onclick = accion;
      el('opciones').append(boton);
    }
    el('opciones').firstElementChild?.focus();
  }
  const avanzar = () => { paso++; mostrar(); };
  function mostrar(aviso = '') {
    const m = muestras[turno];
    if (paso === 0) return pantalla('Mostrador · 1 de 5', 'Elige el turno que vas a inspeccionar.',
      Object.entries(muestras).map(([id, d]) => [d.nombre + ' · ' + d.hora, () => { turno = id; avanzar(); }]));
    if (paso === 1) return pantalla('Banco DHT11 · 2 de 5', 'Ensaya ambas variables. Banco: ' +
      (pruebas.has('Calentador') ? '30 °C' : '24 °C') + ' · ' + (pruebas.has('Humidificador') ? '72 % HR.' : '55 % HR.') + ' ' + aviso,
    [...['Calentador', 'Humidificador'].map(prueba => [prueba, () => { pruebas.add(prueba); mostrar(); }]),
      ['Guardar prueba', () => pruebas.size === 2 ? avanzar() : mostrar('Completa ambos ensayos.')]]);
    if (paso === 2) return pantalla('Almacén · 3 de 5', m.nombre + ' · ' + numero(m.temperatura) + ' °C · ' + numero(m.humedad) + ' % HR.',
      [['Registrar muestra', avanzar]]);
    if (paso === 3) return pantalla('Recepción · 4 de 5', 'Llegaron dos cajas de café y una de insumos. ' + aviso,
      [2, 3, 4].map(n => [n + ' cajas', () => n === 3 ? avanzar() : mostrar('Revisa el conteo.')]));
    if (paso === 4) return pantalla('Administración · 5 de 5', numero(m.temperatura) + ' °C y ' + numero(m.humedad) +
      ' % HR. Inspecciona si se supera 28 °C o 65 % HR. ' + aviso,
    ['Cerrar sin incidencia', 'Solicitar inspección'].map(nombre => [nombre, () => {
      intentos++;
      if (nombre !== decision(m.temperatura, m.humedad)) return mostrar('Revisa la regla y vuelve a decidir.');
      guardarRonda(bitacora(turno, intentos, 'Recorrido guiado'));
      avanzar();
    }]));
    pantalla('Bitácora firmada', 'Tu decisión quedó registrada en la bitácora de práctica.', [['Iniciar otra ronda', guia]]);
  }
  mostrar();
}

guia();
