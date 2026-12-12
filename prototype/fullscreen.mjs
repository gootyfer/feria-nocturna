const stage = document.querySelector('#stage');
const button = document.querySelector('#fullscreen');
const help = document.querySelector('#screen-help');

button.hidden = navigator.standalone || matchMedia('(display-mode: standalone)').matches
  || matchMedia('(display-mode: fullscreen)').matches;

function showHelp(message) {
  help.textContent = message;
  help.hidden = !help.hidden;
  button.setAttribute('aria-expanded', String(!help.hidden));
}

button.addEventListener('click', async () => {
  if (!document.fullscreenEnabled || !stage.requestFullscreen) {
    showHelp('Para jugar sin la barra del navegador, usa Compartir → Añadir a la pantalla de inicio y abre el juego desde su icono.');
    return;
  }
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await stage.requestFullscreen();
  } catch {
    showHelp('La pantalla completa no está disponible en esta pestaña. Abre el enlace directamente en el navegador.');
  }
});

document.addEventListener('fullscreenchange', () => {
  const label = document.fullscreenElement ? 'Salir de pantalla completa' : 'Pantalla completa';
  button.setAttribute('aria-label', label);
  button.setAttribute('aria-expanded', 'false');
  button.title = label;
  help.hidden = true;
});
