# Mi Asistente de Estudio con Gemini

Extensión para Microsoft Edge que muestra un panel flotante en la página que tú configures y resume su contenido con Gemini.

## Requisitos

- Microsoft Edge.
- Una API key de Gemini. Se obtiene en [Google AI Studio](https://aistudio.google.com/apikey).

## Instalación

1. Descarga o clona este repositorio en una carpeta fija de tu equipo. Si luego la mueves o la borras, la extensión dejará de funcionar.
2. Abre `edge://extensions` en Edge.
3. Activa el **Modo de desarrollador**.
4. Pulsa **Cargar desempaquetada** y elige la carpeta que contiene `manifest.json`.

## Configuración

1. Haz clic en el icono de la extensión para abrir la configuración. Si no lo ves, búscalo en el menú de extensiones (icono de pieza de rompecabezas).
2. Escribe tu **API key de Gemini**.
3. Escribe la **página donde debe ejecutarse**, con el puerto si lo tiene. Por ejemplo: `https://ejemplo.com:8444/`.
4. Pulsa **Guardar** y acepta el permiso que pide Edge para acceder a ese sitio.

Para cambiar la API key o la página, repite estos pasos.

## Uso

Abre la página configurada. El panel aparece abajo a la derecha.

- **Resumir:** resume el texto visible de la página.
- **Transparencia:** ajusta la opacidad del panel.
- **Mover:** arrastra el panel desde su título.
- **Plegar o desplegar:** haz clic en el título.

## Actualización

Después de cambiar los archivos, pulsa **Recargar** en la extensión desde `edge://extensions` y recarga la página. La configuración se conserva.

## Privacidad

- La API key se guarda solo en tu navegador. No la escribas en el código ni la subas al repositorio.
- Al pulsar **Resumir**, el texto visible de la página se envía a Gemini (Google). Evita usarlo en páginas con datos personales.
