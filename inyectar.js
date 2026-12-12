(() => {
  const ID_PANEL = 'asistente-estudio';
  if (document.getElementById(ID_PANEL)) return; // Evita paneles duplicados

  const INSTRUCCION = `Procesa el contenido completo de esta página web. Tienes acceso a toda la información del HTML.
    Instrucciones estrictas:
    Localiza todos los bloques div que coincidan con ese selector en la página para las preguntas activas.
    Para cada uno, extrae el enunciado de la pregunta y todas las opciones de respuesta.
    Analiza y selecciona la opción correcta para cada pregunta.
    Debes responder obligatoriamente la totalidad de las preguntas que encuentres en la página, sin omitir ninguna.
    Devuelve únicamente el listado de respuestas correctas, numeradas en el orden exacto en que aparecen en el formulario.
    Formato de salida obligatorio (sin introducciones, sin explicaciones, sin comentarios, sin despedidas):
    1. B) Texto de la respuesta correcta (Porcentaje de certeza: x%)
    2. A) Texto de la respuesta correcta (Porcentaje de certeza: x%)
    3. C) Texto de la respuesta correcta (Porcentaje de certeza: x%)
    (y así sucesivamente hasta cubrir todas).
    Si alguna pregunta tiene múltiples respuestas válida, indícalo con el formato 1. A y C) Textos.... 
    Si alguna pregunta es para contestar con texto libre, indícalo con el formato 1. Respuesta de texto: Texto de la respuesta correcta.
    No agregues ningún otro texto fuera de este formato.`;

  // Shadow DOM: los estilos de la página y los del panel no se afectan entre sí.
  const anfitrion = document.createElement('div');
  anfitrion.id = ID_PANEL;
  const raiz = anfitrion.attachShadow({ mode: 'open' });
  raiz.innerHTML = `
    <style>
      :host { all: initial; }
      * { box-sizing: border-box; font-family: "Segoe UI", sans-serif; }
      details { position: fixed; right: 16px; bottom: 16px; z-index: 2147483647; width: 340px;
        max-width: calc(100vw - 32px); background: #fff; color: #222; border: 2px solid #0067b8;
        border-radius: 8px; box-shadow: 0 4px 14px rgba(0,0,0,.2); font-size: 14px; }
      summary { padding: 10px 14px; font-weight: 600; cursor: move; user-select: none; touch-action: none; }
      .cuerpo { padding: 0 14px 14px; }
      button { width: 100%; padding: 9px; font-size: 13px; background: #0067b8; color: #fff; border: 0;
        border-radius: 4px; cursor: pointer; }
      button:disabled { opacity: .55; cursor: default; }
      .transparencia { display: flex; align-items: center; gap: 8px; margin-top: 12px; font-size: 12px; }
      .transparencia input { flex: 1; min-width: 0; accent-color: #0067b8; }
      #salida { margin-top: 12px; padding-top: 12px; border-top: 1px solid #ddd; max-height: 40vh;
        overflow-y: auto; white-space: pre-wrap; overflow-wrap: anywhere; line-height: 1.45; }
    </style>
    <details open>
      <summary title="Arrastra para mover; haz clic para plegar">Asistente de estudio</summary>
      <div class="cuerpo">
        <button id="resumir">Resumir</button>
        <div id="salida" role="status">Pulsa Resumir para empezar.</div>
        <label class="transparencia">Transparencia
          <input id="transparencia" type="range" min="0" max="80" step="5" value="0">
        </label>
      </div>
    </details>`;

  const panel = raiz.querySelector('details');
  const salida = raiz.getElementById('salida');
  const boton = raiz.getElementById('resumir');

  boton.addEventListener('click', async () => {
    const textoPagina = document.body.innerText.trim();
    if (!textoPagina) {
      salida.textContent = 'No encontré texto en esta página.';
      return;
    }
    boton.disabled = true;
    salida.textContent = 'Analizando la página…';
    try {
      const respuesta = await chrome.runtime.sendMessage({
        tipo: 'consultar', instruccion: INSTRUCCION, textoPagina
      });
      salida.textContent = respuesta?.error ? `Error: ${respuesta.error}` : respuesta.texto;
    } catch {
      salida.textContent = 'Se perdió la conexión con la extensión. Recarga la página e inténtalo de nuevo.';
    } finally {
      boton.disabled = false;
    }
  });

  // Si la extensión se recargó, el valor no se guarda pero el panel sigue funcionando.
  const guardar = (valores) => {
    try {
      chrome.storage.sync.set(valores).catch(() => {});
    } catch {}
  };

  // Transparencia del panel: se limita al 80 % para no perderlo de vista, y se recuerda entre visitas.
  const transparencia = raiz.getElementById('transparencia');
  const aplicarTransparencia = () => {
    panel.style.opacity = 1 - transparencia.value / 100;
  };
  transparencia.addEventListener('input', aplicarTransparencia);
  transparencia.addEventListener('change', () => {
    guardar({ transparencia: Number(transparencia.value) });
  });

  // Mover el panel arrastrando el título. Mientras no se mueva, queda abajo a la derecha.
  const titulo = raiz.querySelector('summary');
  let posicion = null; // Lugar elegido { x, y }
  let arrastre = null;
  let seArrastro = false;

  // Coloca el panel en el lugar elegido, pero siempre dentro de la ventana.
  function colocar() {
    if (!posicion) return;
    const limitar = (valor, maximo) => Math.max(0, Math.min(valor, maximo));
    panel.style.left = `${limitar(posicion.x, document.documentElement.clientWidth - panel.offsetWidth)}px`;
    panel.style.top = `${limitar(posicion.y, window.innerHeight - panel.offsetHeight)}px`;
    panel.style.right = panel.style.bottom = 'auto';
  }

  titulo.addEventListener('pointerdown', (evento) => {
    seArrastro = false;
    if (evento.button !== 0) return;
    const { left, top } = panel.getBoundingClientRect();
    arrastre = { inicioX: evento.clientX, inicioY: evento.clientY, left, top };
    titulo.setPointerCapture(evento.pointerId);
  });
  titulo.addEventListener('pointermove', (evento) => {
    if (!arrastre) return;
    const dx = evento.clientX - arrastre.inicioX;
    const dy = evento.clientY - arrastre.inicioY;
    if (!seArrastro && Math.hypot(dx, dy) < 5) return; // Un temblor del clic no es un arrastre
    seArrastro = true;
    posicion = { x: arrastre.left + dx, y: arrastre.top + dy };
    colocar();
  });
  titulo.addEventListener('lostpointercapture', () => {
    arrastre = null;
    if (!seArrastro) return;
    const { left, top } = panel.getBoundingClientRect();
    posicion = { x: left, y: top };
    guardar({ posicion });
  });
  titulo.addEventListener('click', (evento) => {
    if (seArrastro) evento.preventDefault(); // Al soltar tras arrastrar, no plegar
    seArrastro = false;
  });

  // Reajusta si cambia la ventana o si el panel crece (al desplegarlo o mostrar un resumen).
  window.addEventListener('resize', colocar);
  new ResizeObserver(colocar).observe(panel);

  document.body.appendChild(anfitrion);

  chrome.storage.sync.get({ transparencia: 0, posicion: null }).then((guardado) => {
    transparencia.value = guardado.transparencia;
    aplicarTransparencia();
    posicion = guardado.posicion;
    colocar();
  }).catch(() => {});
})();
