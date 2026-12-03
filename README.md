# Mi Dulce Tesoro · Prototipo2

Panel administrativo para la exposición integradora de la Semana 18. React, Express y MySQL comparten ventas, gastos, cierres y lecturas de almacén. Dulce IA consulta esos datos mediante DeepSeek y Capacitación abre el entorno 3D de la cafetería.

## Arranque local

Copia `.env.example` a `.env` y completa las contraseñas de MySQL. Para utilizar la IA generativa añade la clave de DeepSeek en ese mismo archivo.

```bash
./start.sh
```

Abre [el panel local](http://localhost:8081). Con `MOCK_AUTH=true` el acceso local acepta credenciales de prueba. En EC2, el panel requiere una cuenta configurada por el administrador. `docker compose down` detiene todo y conserva MySQL.

Con `SEED_BUSINESS_DATA=true`, el servidor agrega registros de demostración desde el 1 de enero del año actual hasta la fecha de Lima. La carga conserva las filas existentes y registra cada día incorporado. TH-01 genera lecturas de temperatura y humedad mediante software cada diez segundos. Las condiciones de capacitación son ejercicios independientes.

## Demostración

1. Consulta el tablero y compara ventas y gastos en Reportes. En IoT Almacén verifica cómo cambia la hora de la última lectura. El sistema pide inspección al superar 28 °C o 65 % HR.
2. En Dulce IA pregunta «¿Cómo está el almacén?» o «Compara las ventas de enero y febrero». Si DeepSeek está disponible, la respuesta indica su nombre y toma las cifras del servidor. Puedes preguntar «¿y marzo?» para continuar.
3. En Cierre mensual selecciona un período y genera un borrador. Revisa los importes y el análisis, escribe una observación y rechaza o aprueba. Cada revisión queda ligada al período y a la versión. La aprobación habilita el CSV y bloquea otro cierre de ese mes.
4. Abre Capacitación. Completa el turno, la prueba de temperatura y humedad, la recepción de tres cajas y la decisión del almacén. Existe un recorrido guiado y una sala compartida. La bitácora conserva las últimas 20 rondas en el navegador.

## Arquitectura

```mermaid
flowchart LR
    Panel[React · tablero, reportes, IoT y cierre] --> Proxy[Nginx]
    XR[Ronda Three.js] --> Proxy
    Proxy --> API[Express]
    API --> DB[(MySQL)]
    Sensor[Generador TH-01] --> DB
    API --> DeepSeek[DeepSeek · plan y respuesta]
    API --> Room[Sala 3D]
    GH[GitHub Actions] --> Tests[Compilación y aceptación]
    Caddy[Caddy · HTTPS en EC2] --> Proxy
```

El diagnóstico del TA4 identifica el cierre repetitivo, la falta de trazabilidad y la decisión ante una alerta de almacén. El cierre web traslada las validaciones del flujo OpenRPA al servidor. Dulce IA recibe el mismo estado ambiental que el panel y la ronda permite practicar esa decisión.

`node test/acceptance.mjs` verifica la integración en una base desechable. La prueba aprueba el período de enero del año actual, por lo que se ejecuta en un entorno de pruebas independiente. GitHub Actions compila ambos servicios y ejecuta las comprobaciones. El despliegue está documentado en [deploy/README.md](deploy/README.md).
