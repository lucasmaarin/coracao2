// ===== PERSONALIZE AQUI =====
const CONFIG = {
  nome: "Meu amor",
  mensagem: "Você é a melhor parte dos meus dias. Este coração é pequeno perto do que sinto por você.",
  assinatura: "Com amor, Lucas.",
  musica: "musica.mp3",  // nome do arquivo dentro da pasta public ("" = sem música)
  musicaInicio: 0,       // segundos: de onde a música começa (e volta ao repetir)
  volume: 0.8            // 0 a 1
};
// ============================

const $ = (id) => document.getElementById(id);
const cv = $("heart"), ctx = cv.getContext("2d");
const root = document.documentElement;

// Cores do vídeo: laranja, roxo, verde, laranja, rosa (trocam a cada 2s)
const PALETA = [[255, 120, 20], [190, 90, 255], [40, 255, 150], [255, 120, 20], [255, 100, 230]];
const cor = PALETA[0].slice();

// Curva do coração (480 pontos), começando na dobra de cima
const N = 480;
const PTS = Array.from({ length: N }, (_, i) => {
  const t = (i / N) * Math.PI * 2;
  return {
    x: 16 * Math.sin(t) ** 3,
    y: -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))
  };
});
const X = new Float32Array(N + 1), Y = new Float32Array(N + 1);

const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
let dpr = 1, W = 0, H = 0, s = 1, cx = 0, cy = 0;
const MAXP = innerWidth < 700 ? 1500 : 2600, NEM = innerWidth < 700 ? 6 : 9;
let T = 0, h = 0, lap = reduzir ? 1 : 0, last = 0, fc = 0;
const ps = [];

function ajustar() {
  dpr = Math.min(devicePixelRatio || 1, 1.5);
  W = cv.width = innerWidth * dpr;
  H = cv.height = innerHeight * dpr;
  s = Math.min(W * 0.8 / 32, H * 0.46 / 29);
  cx = W / 2; cy = H * 0.4;
}
addEventListener("resize", ajustar);
ajustar();

function emitir(x, y, forca, cs, n) {
  for (let i = 0; i < n && ps.length < MAXP; i++) {
    const a = Math.random() * 6.283, v = Math.random() * forca * dpr;
    const nx = x - cx, ny = y - cy, d = Math.hypot(nx, ny) || 1;
    ps.push({
      x: x + (Math.random() - .5) * 4 * dpr, y: y + (Math.random() - .5) * 4 * dpr,
      vx: Math.cos(a) * v + (nx / d) * .35 * dpr, vy: Math.sin(a) * v + (ny / d) * .35 * dpr,
      t: 0, l: 1 + Math.random() * 1.6, z: (0.8 + Math.random() * 1.6) * dpr,
      c: `rgb(${cs})`
    });
  }
}

function traco(fim, largura, estilo, alfa) {
  ctx.beginPath();
  ctx.moveTo(X[0], Y[0]);
  for (let i = 1; i <= fim; i++) ctx.lineTo(X[i], Y[i]);
  ctx.lineWidth = largura * dpr; ctx.strokeStyle = estilo; ctx.globalAlpha = alfa;
  ctx.stroke();
}

function frame(now) {
  const dt = last ? Math.max(0, Math.min(0.05, (now - last) / 1000)) : 0; last = now; T += dt;
  const k = dt * 60;

  // cor atual (transição suave entre as cores da paleta)
  const alvo = PALETA[Math.floor(T / 2) % PALETA.length];
  for (let i = 0; i < 3; i++) cor[i] += (alvo[i] - cor[i]) * Math.min(1, dt * 4);
  const cs = cor.map(Math.round).join(",");
  if ((fc++ & 3) === 0) root.style.setProperty("--cor", cs); // atualiza o brilho de fundo só de vez em quando

  // posição dos pontos (com batimento depois da primeira volta)
  const sc = lap ? 1 + 0.025 * Math.sin(T * 3) : 1;
  for (let i = 0; i <= N; i++) {
    const p = PTS[i % N];
    X[i] = cx + p.x * s * sc; Y[i] = cy + (p.y - 2.5) * s * sc;
  }

  // cabeça brilhante percorrendo o coração
  if (!reduzir) {
    h += dt * 220;
    if (h >= N) { h -= N; if (++lap === 1) revelar(); }
  }
  const hi = Math.floor(h);

  ctx.clearRect(0, 0, W, H);
  ctx.globalCompositeOperation = "lighter";
  ctx.lineCap = ctx.lineJoin = "round";

  // contorno: brilho largo + miolo claro
  const fim = lap ? N : hi;
  if (fim > 1) {
    traco(fim, 10, `rgb(${cs})`, 0.14);
    traco(fim, 4, `rgb(${cs})`, 0.55);
    traco(fim, 1.4, "#fff", 0.75);
  }

  // rastro mais forte atrás da cabeça
  if (!reduzir) {
    const L = 80;
    for (let j = 0; j < L; j++) {
      const i = hi - L + j;
      if (!lap && i < 0) continue;
      const a = ((i % N) + N) % N, b = a + 1, f = j / L;
      ctx.beginPath(); ctx.moveTo(X[a], Y[a]); ctx.lineTo(X[b], Y[b]);
      ctx.lineWidth = (1 + 5 * f) * dpr; ctx.strokeStyle = `rgb(${cs})`; ctx.globalAlpha = f * f;
      ctx.stroke();
    }
    // cabeça
    const g = ctx.createRadialGradient(X[hi], Y[hi], 0, X[hi], Y[hi], 18 * dpr);
    g.addColorStop(0, "#fff"); g.addColorStop(.25, `rgb(${cs})`); g.addColorStop(1, "transparent");
    ctx.globalAlpha = 1; ctx.fillStyle = g;
    ctx.fillRect(X[hi] - 18 * dpr, Y[hi] - 18 * dpr, 36 * dpr, 36 * dpr);

    emitir(X[hi], Y[hi], 1.5, cs, NEM);
  }
  if (lap) { const i = (Math.random() * N) | 0; emitir(X[i], Y[i], .6, cs, reduzir ? 0 : 2); }

  // partículas (poeira de neon)
  for (let i = ps.length - 1; i >= 0; i--) {
    const p = ps[i];
    p.t += dt;
    if (p.t >= p.l) { ps[i] = ps[ps.length - 1]; ps.pop(); continue; }
    p.vx *= 0.985; p.vy *= 0.985; p.x += p.vx * k; p.y += p.vy * k;
    const a = 1 - p.t / p.l;
    ctx.globalAlpha = a * a; ctx.fillStyle = p.c;
    ctx.fillRect(p.x, p.y, p.z, p.z);
  }
  requestAnimationFrame(frame);
}

function revelar() {
  $("texto").classList.add("on");
  const m = CONFIG.mensagem; let i = 0;
  const id = setInterval(() => {
    $("digitado").textContent = m.slice(0, ++i);
    $("resto").textContent = m.slice(i);
    if (i >= m.length) clearInterval(id);
  }, 55);
}

$("titulo").textContent = `Para ${CONFIG.nome} ❤️`;
$("resto").textContent = CONFIG.mensagem;
$("assinatura").textContent = CONFIG.assinatura;

const audio = $("musica"), som = $("som");
function tocar() {
  if (!CONFIG.musica) return;
  if (!audio.getAttribute("src")) audio.src = CONFIG.musica;
  if (CONFIG.musicaInicio) {
    const ir = () => { audio.currentTime = CONFIG.musicaInicio; };
    audio.readyState >= 1 ? ir() : audio.addEventListener("loadedmetadata", ir, { once: true });
  }
  audio.addEventListener("ended", () => { audio.currentTime = CONFIG.musicaInicio; audio.play(); });
  audio.volume = 0;
  audio.play().then(() => {
    som.hidden = false; // o botão só aparece se a música realmente tocou
    const f = setInterval(() => { // entrada suave do volume
      audio.volume = Math.min(CONFIG.volume, audio.volume + 0.02);
      if (audio.volume >= CONFIG.volume) clearInterval(f);
    }, 100);
  }).catch(() => { }); // sem o arquivo, segue sem som
}
som.addEventListener("click", () => {
  audio.muted = !audio.muted;
  som.textContent = audio.muted ? "🔇" : "🔊";
  som.setAttribute("aria-label", audio.muted ? "Ligar o som" : "Desligar o som");
});

// baixa a música em segundo plano, só depois que a página já carregou
addEventListener("load", () => {
  if (CONFIG.musica) { audio.preload = "auto"; audio.src = CONFIG.musica; }
});

$("abrir").addEventListener("click", () => {
  $("intro").classList.add("fora");
  last = 0;
  requestAnimationFrame(frame);
  if (reduzir) revelar();
  try { tocar(); } catch (e) { } // se a música falhar, o coração continua
});