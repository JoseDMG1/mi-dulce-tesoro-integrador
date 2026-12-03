# Despliegue de Prototipo2 en EC2

La instancia actual usa Amazon Linux 2023 x86_64 y Caddy con un certificado HTTPS para el DNS público. Docker Compose publica el puerto 8081 en loopback y mantiene MySQL en la red privada del proyecto.

1. Instala Docker Engine y el plugin oficial de Docker Compose. Habilita Docker para que inicie con la instancia.
2. Copia el código de esta versión a un directorio de despliegue. Crea el entorno a partir de `.env.example`, con permisos 600 y fuera del árbol público. Define contraseñas propias de MySQL, `REQUIRE_PANEL_AUTH=true`, `MOCK_AUTH=false`, una cuenta `PANEL_EMAIL` y `PANEL_PASSWORD`, y un `JWT_SECRET` robusto. Configura la clave de DeepSeek en el mismo archivo.
3. Arranca los servicios. Si el entorno está fuera de la aplicación, exporta su ruta como `MDT_ENV_FILE`.

   ```bash
   export MDT_ENV_FILE=/etc/mi-dulce-tesoro-v2/panel.env
   docker compose --env-file "$MDT_ENV_FILE" up -d --build --wait
   curl -fsS http://127.0.0.1:8081/health
   ```

4. Comprueba en el puerto local que el panel requiere credenciales y que abre la ronda. Usa `deploy/Caddyfile` con `SITE_HOST` definido para dirigir el DNS HTTPS a Prototipo2. Valida la configuración de Caddy antes de cargarla.
5. Comprueba inicio de sesión, lectura ambiental, capacitación y una respuesta de DeepSeek desde el dominio público.

El volumen de MySQL conserva los registros y el historial de cierre al recrear los contenedores.
