const campoClave = document.getElementById('apiKey');
const campoPagina = document.getElementById('pagina');
const estado = document.getElementById('estado');

function mostrar(texto, tipo) {
  estado.textContent = texto;
  estado.className = tipo;
}

// Convierte lo que escribe el usuario en un patrón de sitio, p. ej. https://1.2.3.4:8444/*
function obtenerPatron(texto) {
  const conProtocolo = /^[a-z]+:\/\//i.test(texto) ? texto : `https://${texto}`;
  const url = new URL(conProtocolo);
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Protocolo no admitido');
  return { pagina: url.href, patron: `${url.origin}/*` };
}

chrome.storage.local.get(['apiKey', 'pagina']).then(({ apiKey = '', pagina = '' }) => {
  campoClave.value = apiKey;
  campoPagina.value = pagina;
});

document.getElementById('formulario').addEventListener('submit', async (evento) => {
  evento.preventDefault();

  const apiKey = campoClave.value.trim();
  if (!apiKey) return mostrar('Escribe tu API key.', 'error');

  let destino;
  try {
    destino = obtenerPatron(campoPagina.value.trim());
  } catch {
    return mostrar('La dirección de la página no es válida.', 'error');
  }

  try {
    // Debe ser lo primero que se espere: Edge solo lo permite justo después del clic.
    const permitido = await chrome.permissions.request({ origins: [destino.patron] });
    if (!permitido) return mostrar('No se guardó: hace falta el permiso para esa página.', 'error');

    const { patron: anterior } = await chrome.storage.local.get('patron');
    await chrome.storage.local.set({ apiKey, ...destino });
    const respuesta = await chrome.runtime.sendMessage({ tipo: 'activar' });
    if (respuesta?.error) throw new Error(respuesta.error);

    if (anterior && anterior !== destino.patron) {
      await chrome.permissions.remove({ origins: [anterior] }).catch(() => {});
    }
    campoPagina.value = destino.pagina;
    mostrar('Guardado. Abre la página y verás el panel abajo a la derecha.', 'ok');
  } catch (error) {
    mostrar(`No se pudo guardar: ${error.message}`, 'error');
  }
});
