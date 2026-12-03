export const muestras = {
  apertura: { nombre: 'Apertura', hora: '08:00', temperatura: 24.1, humedad: 56 },
  tarde: { nombre: 'Tarde', hora: '14:00', temperatura: 29.4, humedad: 71 },
};

export function decision(temperatura, humedad) {
  return temperatura > 28 || humedad > 65 ? 'Solicitar inspección' : 'Cerrar sin incidencia';
}

export function bitacora(turno, intentos, modo) {
  const muestra = muestras[turno];
  return {
    turno: muestra.nombre, temperatura: muestra.temperatura, humedad: muestra.humedad,
    decision: decision(muestra.temperatura, muestra.humedad), intentos, modo,
    fecha: new Date().toISOString()
  };
}

export function leerBitacora() {
  try {
    const rondas = JSON.parse(localStorage.getItem('mdt-bitacora-v1') || '[]');
    return Array.isArray(rondas) ? rondas : [];
  } catch {
    return [];
  }
}

export function guardarRonda(registro) {
  localStorage.setItem('mdt-bitacora-v1', JSON.stringify([registro, ...leerBitacora()].slice(0, 20)));
}
