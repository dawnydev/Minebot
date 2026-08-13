const mineflayer = require('mineflayer');
const { mineflayer: prismarineViewer } = require('prismarine-viewer');
const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

// Configuração do Bot
const bot = mineflayer.createBot({
    host: "jogar.mush.com.br",
    username: "PorFavorEsseNickPasse",
    auth: 'offline',
    version: '1.8.9'
});

// Inicializa o viewer
const viewer = prismarineViewer(bot, { port: PORT, firstPerson: true });

// Middleware para JSON
app.use(express.json());

// Rota de controle (O "Cérebro" dos botões)
app.post('/control', (req, res) => {
    const { action, state } = req.body;
    if (action === 'hit') {
        // Lógica de bater
        const target = bot.nearestEntity();
        if (target) bot.attack(target);
        bot.swingArm();
    } else {
        bot.setControlState(action, state);
    }
    res.sendStatus(200);
});

// Rota de Chat
app.post('/chat', (req, res) => {
    bot.chat(req.body.message);
    res.sendStatus(200);
});

// Interface de Overlay (Injectando na página do viewer)
// Nota: O prismarine-viewer serve arquivos estáticos. 
// Para ser simples, vamos criar nossa própria rota e injetar o overlay.
app.get('/controller', (req, res) => {
    res.send(`
    <html>
    <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no">
        <style>
            body { margin:0; overflow:hidden; background: #000; }
            #overlay { position:absolute; bottom:20px; left:20px; z-index:100; display:grid; grid-template-columns: repeat(3, 60px); gap: 10px; }
            .btn { width:60px; height:60px; background:rgba(255,255,255,0.2); color:white; border:none; border-radius:10px; font-weight:bold; }
            .btn:active { background:rgba(255,255,255,0.5); }
            #chat-box { position:absolute; top:20px; left:20px; }
        </style>
    </head>
    <body>
        <iframe src="/" style="width:100vw; height:100vh; border:none;"></iframe>
        <div id="overlay">
            <button class="btn" onpointerdown="send('forward',true)" onpointerup="send('forward',false)">W</button>
            <button class="btn" onpointerdown="send('left',true)" onpointerup="send('left',false)">A</button>
            <button class="btn" onpointerdown="send('back',true)" onpointerup="send('back',false)">S</button>
            <button class="btn" onpointerdown="send('right',true)" onpointerup="send('right',false)">D</button>
            <button class="btn" onpointerdown="send('jump',true)" onpointerup="send('jump',false)">Pular</button>
            <button class="btn" onpointerdown="send('sneak',true)" onpointerup="send('sneak',false)">Agachar</button>
            <button class="btn" onpointerdown="send('sprint',true)" onpointerup="send('sprint',false)">Correr</button>
            <button class="btn" onpointerdown="send('hit',true)">Bater</button>
        </div>
        <script>
            function send(action, state) { fetch('/control', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({action, state})}); }
        </script>
    </body>
    </html>
    `);
});

console.log(`Bot online! Acesse o link do Render e adicione /controller no final.`);
