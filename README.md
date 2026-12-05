# Surpresa: Neon Particle Heart

Site estático (HTML + CSS + JS), sem dependências.

## Personalizar
- Abra `public/script.js` e edite o bloco `CONFIG` (nome, mensagem e assinatura).
- Música: coloque seu arquivo (ex.: `musica.mp3`) dentro de `public/` e ajuste `musica`, `musicaInicio` (segundo onde começa) e `volume` no `CONFIG`. Ela toca quando ela clicar em Abrir, e um botão no canto liga/desliga o som.

## Testar no computador
    python3 -m http.server -d public 8000
Abra http://localhost:8000

## Publicar no Render
1. Crie um repositório no GitHub e envie estes arquivos (a pasta `public`, o `render.yaml` e este README).
2. No Render: **New +** → **Static Site** → escolha o repositório.
3. Preencha: **Build Command** em branco (ou `echo ok`) e **Publish Directory** = `public`.
4. Clique em **Create Static Site**. Em ~1 minuto o link `https://seu-nome.onrender.com` estará no ar.

(Alternativa: **New +** → **Blueprint**, que lê o `render.yaml` automaticamente.)
