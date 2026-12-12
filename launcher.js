const http = require('http');
const { spawn, execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const DEFAULT_PORT = 3050;
let PORT = DEFAULT_PORT;
if (process.env.PORT !== undefined) {
    const parsedPort = parseInt(process.env.PORT, 10);
    if (!Number.isNaN(parsedPort) && parsedPort >= 1 && parsedPort <= 65535) {
        PORT = parsedPort;
    } else {
        console.warn(`-> Geçersiz PORT değeri "${process.env.PORT}". Varsayılan ${DEFAULT_PORT} kullanılıyor.`);
    }
}
let viteProcess = null;

const html = `
<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>🎓 GAIA Launcher</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800&display=swap');
        
        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }

        body { 
            font-family: 'Outfit', sans-serif; 
            background: linear-gradient(135deg, #0c0f1a 0%, #141829 50%, #1a1f35 100%); 
            color: #ffffff; 
            display: flex; 
            align-items: center; 
            justify-content: center; 
            min-height: 100vh; 
            overflow: hidden; 
        }

        .glass-panel { 
            background: rgba(255, 255, 255, 0.04); 
            backdrop-filter: blur(20px); 
            -webkit-backdrop-filter: blur(20px); 
            border-radius: 24px; 
            padding: 50px; 
            text-align: center; 
            box-shadow: 0 12px 40px 0 rgba(0, 0, 0, 0.4); 
            border: 1px solid rgba(255, 255, 255, 0.08); 
            max-width: 600px; 
            width: 90%; 
            animation: fadeIn 0.8s ease-out forwards;
        }

        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }

        h1 { 
            margin-bottom: 16px; 
            font-size: 3.2rem; 
            font-weight: 800;
            color: #ffffff;
            letter-spacing: -0.02em;
        }

        .accent-text {
            background: linear-gradient(135deg, #8b7cf7 0%, #c4b5fd 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }

        p.subtitle { 
            font-size: 1.15rem; 
            line-height: 1.6; 
            margin-bottom: 32px; 
            color: rgba(255, 255, 255, 0.8); 
            font-weight: 300;
        }

        .features {
            display: flex;
            justify-content: center;
            gap: 12px;
            margin-bottom: 36px;
            flex-wrap: wrap;
        }

        .feature-badge {
            background: rgba(139, 124, 247, 0.15);
            padding: 8px 18px;
            border-radius: 50px;
            font-size: 0.88rem;
            border: 1px solid rgba(139, 124, 247, 0.3);
            color: #c4b5fd;
            font-weight: 600;
        }

        .btn { 
            background: linear-gradient(135deg, #6c5ce7 0%, #a78bfa 100%);
            color: white; 
            border: none; 
            padding: 16px 48px; 
            font-size: 1.15rem; 
            font-family: 'Outfit', sans-serif;
            border-radius: 50px; 
            cursor: pointer; 
            transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1); 
            box-shadow: 0 10px 25px rgba(108, 92, 231, 0.4); 
            font-weight: 600; 
            display: inline-flex;
            align-items: center;
            gap: 10px;
        }

        .btn:hover { 
            transform: translateY(-3px) scale(1.03); 
            box-shadow: 0 15px 35px rgba(108, 92, 231, 0.5); 
        }

        .btn:active {
            transform: translateY(1px);
        }

        .loader-container {
            display: none;
            margin-top: 30px;
            animation: fadeIn 0.5s ease-out;
        }

        .spinner {
            width: 44px;
            height: 44px;
            border: 4px solid rgba(255,255,255,0.1);
            border-left-color: #8b7cf7;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 0 auto 15px auto;
        }

        @keyframes spin {
            to { transform: rotate(360deg); }
        }

        .loader-text {
            color: #c4b5fd;
            font-weight: 600;
            font-size: 1.1rem;
        }
        
        .loader-subtext {
            font-size: 0.85rem;
            color: rgba(255,255,255,0.6);
            margin-top: 6px;
        }

        .logo-icon {
            font-size: 4rem;
            margin-bottom: 10px;
            display: block;
        }

        .footer-credit {
            margin-top: 32px;
            font-size: 0.88rem;
            color: rgba(255, 255, 255, 0.5);
            font-weight: 500;
        }
        
        .footer-credit .credit-btn {
            --credit-a: #a78bfa;
            --credit-b: #6c5ce7;
            --credit-bg: rgba(20, 24, 41, 0.9);
            --credit-border: rgba(255, 255, 255, 0.14);
            --credit-ink: #ffffff;
            --credit-ink-soft: rgba(255, 255, 255, 0.72);
        }
        /* "<Created by an1lbayram/>" signature button (same design as Nefes).
           Each site sets the --credit-* colours to match its own palette. */
        .credit-btn {
          --credit-a: #2f6f5e;
          --credit-b: #b4643c;
          --credit-bg: #ffffff;
          --credit-border: rgba(0, 0, 0, 0.18);
          --credit-ink: #1c2321;
          --credit-ink-soft: #4a5552;
          --credit-focus: var(--credit-a);
          --credit-font: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
          position: relative;
          isolation: isolate;
          display: inline-flex;
          align-items: center;
          gap: 2px;
          min-height: 2.375rem;
          padding: 0.4375rem 0.9375rem;
          border: 1px solid var(--credit-border);
          border-radius: 999px;
          background: var(--credit-bg);
          font-family: var(--credit-font);
          font-size: 0.82rem;
          font-weight: 400;
          letter-spacing: 0.01em;
          line-height: 1.2;
          color: var(--credit-ink-soft);
          text-decoration: none;
          white-space: nowrap;
          overflow: hidden;
          cursor: pointer;
          transition:
            color 0.3s ease,
            border-color 0.3s ease,
            transform 0.3s cubic-bezier(0.2, 0.7, 0.2, 1),
            box-shadow 0.3s ease;
        }
        .credit-btn:hover { text-decoration: none; }
        .credit-btn-small {
          min-height: 1.75rem;
          padding: 0.25rem 0.6875rem;
          font-size: 0.7rem;
        }
        .credit-btn::before {
          content: "";
          position: absolute;
          inset: -1px;
          z-index: -1;
          border-radius: inherit;
          padding: 1px;
          background: conic-gradient(from var(--credit-angle, 0deg), var(--credit-a), var(--credit-b), transparent 40%, var(--credit-a));
          -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          opacity: 0;
          transition: opacity 0.35s ease;
        }
        .credit-bracket {
          color: var(--credit-a);
          font-weight: 600;
          transition: transform 0.35s cubic-bezier(0.2, 0.7, 0.2, 1);
        }
        .credit-name {
          color: var(--credit-ink);
          font-weight: 600;
          background: linear-gradient(90deg, var(--credit-a), var(--credit-b)) no-repeat 0 100% / 0 0;
          -webkit-background-clip: text;
          background-clip: text;
          transition: color 0.35s ease;
        }
        .credit-caret {
          width: 0;
          height: 1.05em;
          border-radius: 1px;
          background: var(--credit-a);
          opacity: 0;
          transform: scaleY(0.6);
          transition: width 0.3s ease, margin 0.3s ease, opacity 0.25s ease, transform 0.25s ease;
        }
        .credit-line {
          position: absolute;
          left: 1rem;
          right: 1rem;
          bottom: 0.3rem;
          height: 2px;
          border-radius: 2px;
          background: linear-gradient(90deg, var(--credit-a), var(--credit-b), var(--credit-a));
          background-size: 200% 100%;
          transform: scaleX(0);
          transform-origin: left center;
          transition: transform 0.5s cubic-bezier(0.65, 0, 0.35, 1);
        }
        .credit-btn-small .credit-line { left: 0.7rem; right: 0.7rem; bottom: 0.15rem; }
        .credit-sr {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
          border: 0;
        }
        .credit-btn:hover,
        .credit-btn:focus-visible,
        .credit-btn.is-live {
          color: var(--credit-ink);
          border-color: transparent;
          transform: translateY(-1px);
          box-shadow:
            0 10px 24px -14px color-mix(in srgb, var(--credit-a) 80%, transparent),
            0 0 0 4px color-mix(in srgb, var(--credit-a) 12%, transparent);
        }
        .credit-btn:hover::before,
        .credit-btn:focus-visible::before,
        .credit-btn.is-live::before {
          opacity: 1;
          animation: credit-spin 3.2s linear infinite;
        }
        .credit-btn:hover .credit-bracket:first-child,
        .credit-btn:focus-visible .credit-bracket:first-child,
        .credit-btn.is-live .credit-bracket:first-child { transform: translateX(-3px); }
        .credit-btn:hover .credit-bracket:nth-of-type(2),
        .credit-btn:focus-visible .credit-bracket:nth-of-type(2),
        .credit-btn.is-live .credit-bracket:nth-of-type(2) { transform: translateX(3px); }
        .credit-btn:hover .credit-name,
        .credit-btn:focus-visible .credit-name,
        .credit-btn.is-live .credit-name { color: transparent; background-size: 100% 100%; }
        .credit-btn:hover .credit-caret,
        .credit-btn:focus-visible .credit-caret,
        .credit-btn.is-live .credit-caret {
          width: 7px;
          margin-left: 4px;
          opacity: 1;
          transform: none;
          animation: credit-blink 1s steps(1) infinite 0.3s;
        }
        .credit-btn-small:hover .credit-caret,
        .credit-btn-small:focus-visible .credit-caret { width: 5px; margin-left: 3px; }
        .credit-btn:hover .credit-line,
        .credit-btn:focus-visible .credit-line,
        .credit-btn.is-live .credit-line {
          transform: scaleX(1);
          animation: credit-flow 2.4s linear infinite 0.5s;
        }
        .credit-btn:active { transform: scale(0.97); transition-duration: 0.12s; }
        .credit-btn:focus-visible { outline: 2px solid var(--credit-focus); outline-offset: 3px; }
        @property --credit-angle {
          syntax: "<angle>";
          inherits: false;
          initial-value: 0deg;
        }
        @keyframes credit-spin { to { --credit-angle: 360deg; } }
        @keyframes credit-blink { 50% { opacity: 0; } }
        @keyframes credit-flow { to { background-position: -200% 0; } }
        @media (prefers-reduced-motion: reduce) {
          .credit-btn,
          .credit-btn *,
          .credit-btn::before { animation: none !important; transition: none !important; }
          .credit-btn:hover,
          .credit-btn:focus-visible,
          .credit-btn.is-live { transform: none; }
        }
    </style>
</head>
<body>
    <div class="glass-panel">
        <div class="logo-icon">🎓</div>
        <h1>GA<span class="accent-text">IA</span></h1>
        <p class="subtitle">Sınav Hazırlık ve İnteraktif İstatistik Platformu</p>
        
        <div class="features">
            <span class="feature-badge">Yapay Zeka Destekli</span>
            <span class="feature-badge">Anlık Analiz</span>
            <span class="feature-badge">Pomodoro Odak</span>
        </div>
        
        <button id="startBtn" class="btn" onclick="startApp()">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
            Uygulamayı Başlat
        </button>
        
        <div id="loader" class="loader-container">
            <div class="spinner"></div>
            <div class="loader-text">Geliştirme sunucusu başlatılıyor...</div>
            <div class="loader-subtext">Vite sunucusu hazırlanıyor, otomatik yönlendirileceksiniz.</div>
        </div>

        <div class="footer-credit">
            <a class="credit-btn" href="https://an1lbayram.vercel.app" target="_blank" rel="noopener noreferrer" data-testid="credit-link-footer" data-credit-live>
              <span class="credit-bracket">&lt;</span><span class="credit-label">Created by <span class="credit-name">an1lbayram</span></span><span class="credit-bracket">/&gt;</span><span class="credit-caret" aria-hidden="true"></span><span class="credit-line" aria-hidden="true"></span><span class="credit-sr">(yeni sekmede açılır)</span>
            </a>
        </div>
    </div>

    <script>
        function startApp() {
            document.getElementById('startBtn').style.display = 'none';
            document.getElementById('loader').style.display = 'block';
            
            fetch('/start', { method: 'POST' })
                .then(response => response.json())
                .then(data => {
                    if(data.success) {
                        let dotCount = 0;
                        const loaderText = document.querySelector('.loader-text');
                        
                        const interval = setInterval(() => {
                            dotCount = (dotCount + 1) % 4;
                            loaderText.textContent = "Sunucu hazırlanıyor" + ".".repeat(dotCount);
                        }, 500);

                        setTimeout(() => {
                            clearInterval(interval);
                            window.location.href = data.url;
                        }, 2500);
                    }
                })
                .catch(err => {
                    alert("Sunucu başlatılırken bir hata oluştu. Lütfen konsolu kontrol edin.");
                    document.getElementById('startBtn').style.display = 'inline-flex';
                    document.getElementById('loader').style.display = 'none';
                });
        }
    </script>
</body>
</html>
`;

const server = http.createServer((req, res) => {
    if (req.url === '/' && req.method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(html);
    } else if (req.url === '/start' && req.method === 'POST') {
        const allowedOrigin = `http://localhost:${PORT}`;
        const origin = req.headers['origin'];
        const referer = req.headers['referer'];
        const isAllowedOrigin = origin === allowedOrigin;
        const isAllowedReferer = typeof referer === 'string' && referer.indexOf(allowedOrigin + '/') === 0;

        if (!isAllowedOrigin && !isAllowedReferer) {
            console.warn(`-> /start isteği reddedildi (geçersiz origin/referer): origin=${origin} referer=${referer}`);
            res.writeHead(403, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: false, error: 'Forbidden: invalid origin' }));
            return;
        }

        if (!viteProcess) {
            const appDir = path.join(__dirname, 'quiz-app');
            const nmDir = path.join(appDir, 'node_modules');
            
            if (!fs.existsSync(nmDir)) {
                console.log("-> node_modules klasörü bulunamadı. Bağımlılıklar yükleniyor...");
                try {
                    execSync('npm install', { cwd: appDir, stdio: 'inherit' });
                    console.log("-> Bağımlılıklar başarıyla yüklendi.");
                } catch (e) {
                    console.error("-> npm install hatası:", e);
                }
            }

            console.log("-> React uygulaması (Vite) başlatılıyor...");
            viteProcess = spawn('npm', ['run', 'dev'], {
                cwd: appDir,
                stdio: 'inherit',
                shell: true
            });

            viteProcess.on('close', (code) => {
                console.log(`-> Vite sunucusu ${code} kodu ile kapandı.`);
                viteProcess = null;
            });
        } else {
            console.log("-> Sunucu zaten çalışıyor.");
        }
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, url: 'http://localhost:5173/' }));
    } else {
        res.writeHead(404);
        res.end();
    }
});

server.listen(PORT, () => {
    console.log(`\n=================================================`);
    console.log(`🚀 GAIA Aktif!`);
    console.log(`Tarayıcınızda şu adresi açın: http://localhost:${PORT}`);
    console.log(`=================================================\n`);
    
    const startCmd = (process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'start' : 'xdg-open');
    require('child_process').exec(startCmd + ' http://localhost:' + PORT);
});
