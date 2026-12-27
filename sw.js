// Guarda a app no dispositivo para funcionar sem internet.
// Sempre que mudares ficheiros, sobe a versão para os iPads irem buscar a nova.
const VERSION = 'kidz-v37';
const FILES = [
  './',
  './index.html',
  './css/style.css',
  './js/app.js',
  './js/games.js',
  './js/ui.js',
  './games/galo/galo.js',
  './games/galo/logic.js',
  './games/cinco/cinco.js',
  './games/cinco/logic.js',
  './games/pintar/pintar.js',
  './games/pintar/desenhos.js',
  './games/letras/letras.js',
  './games/letras/logic.js',
  './games/memoria/memoria.js',
  './games/memoria/logic.js',
  './games/sequencias/sequencias.js',
  './games/sequencias/logic.js',
  './games/animais/animais.js',
  './games/animais/logic.js',
  './games/palavras/palavras.js',
  './games/palavras/logic.js',
  './games/adivinha/adivinha.js',
  './games/adivinha/logic.js',
  './games/diferencas/diferencas.js',
  './games/diferencas/logic.js',
  './games/sudoku/sudoku.js',
  './games/sudoku/logic.js',
  './games/esconde/esconde.js',
  './games/esconde/logic.js',
  './games/canos/canos.js',
  './games/canos/logic.js',
  './games/puzzle/puzzle.js',
  './games/puzzle/logic.js',
  './games/puzzle/imagens.js',
  './games/robo/robo.js',
  './games/robo/logic.js',
  './games/contas/contas.js',
  './games/contas/logic.js',
  './games/labirinto/labirinto.js',
  './games/labirinto/logic.js',
  './games/pedra/pedra.js',
  './games/pedra/logic.js',
  './games/montar/montar.js',
  './games/montar/logic.js',
  './games/montar/objetos.js',
  './games/damas/damas.js',
  './games/damas/logic.js',
  './games/dentes/dentes.js',
  './games/dentes/logic.js',
  './games/dentes/desenhos.js',
  './games/mil/mil.js',
  './games/mil/logic.js',
  './games/procura/procura.js',
  './games/procura/logic.js',
  './games/procura/objetos.js',
  './games/lava/lava.js',
  './games/lava/logic.js',
  './games/lava/desenhos.js',
  './games/tesouro/tesouro.js',
  './games/tesouro/logic.js',
  './games/tesouro/desenhos.js',
  './games/apanhada/apanhada.js',
  './games/apanhada/logic.js',
  './games/sandes/sandes.js',
  './games/sandes/logic.js',
  './games/sandes/desenhos.js',
  './games/lutas/lutas.js',
  './games/lutas/logic.js',
  './games/lutas/desenhos.js',
  './games/tijolos/tijolos.js',
  './games/tijolos/logic.js',
  './games/tijolos/desenhos.js',
  './games/escondidas/escondidas.js',
  './games/escondidas/logic.js',
  './games/escondidas/desenhos.js',
  './games/corridas/corridas.js',
  './games/corridas/logic.js',
  './games/meta/meta.js',
  './games/meta/logic.js',
  './games/meta/desenhos.js',
  './games/futebol/futebol.js',
  './games/futebol/logic.js',
  './games/futebol/desenhos.js',
  './games/livros/livros.js',
  './games/livros/logic.js',
  './games/livros/desenhos.js',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSION).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Rede primeiro (para apanhar atualizações), cache se não houver internet.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(VERSION).then((cache) => cache.put(event.request, copy));
        return res;
      })
      .catch(() => caches.match(event.request, { ignoreSearch: true })),
  );
});
