const mineflayer = require('mineflayer');
const { mineflayer: prismarineViewer } = require('prismarine-viewer');
const express = require('express');
const bodyParser = require('body-parser');

const app = express();
app.use(bodyParser.json());

// CONFIGURAÇÃO DO BOT
const CONFIG = {
    host: "jogar.mush.com.br",
    username: "PorFavorEsseNickPasse",
    port: 25565,
    webPort: process.env.PORT || 3000 // Render usa esta porta automaticamente
};

const bot = mineflayer.createBot({
    host: CONFIG.host,
    port: CONFIG.port,
    username: CONFIG.username,
    auth: 'offline',
    version: '1.8.9'
});

// Status do bot
let isSpawned = false;

bot.once('spawn', () => {
    isSpawned = true;
    console.log("Bot logado no servidor!");
    
    // Inicia o Visualizador 3D
    try {
        prismarineViewer(bot, { port: 3001, firstPerson: true });
        console.log("Visualizador 3D rodando na porta 3001");
    } catch (e) {
        console.log("Erro no 3D: " + e.message);
    }
});

// Rota Web Principal
app.get('/', (req, res) => {
    res.send(`
    <!DOCTYPE html>
    <html>
    <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Bot Minecraft 3D</title>
        <style>
            body { margin:0; padding:0; background:#111; color:white; font-family:sans-serif; }
            iframe { width:100vw; height:70vh; border:none; background:#000; }
            .controls { padding:20px; display:flex; gap:10px; flex-direction:column; }
            input { padding:10px; background:#222; border:1px solid #444; color:white; }
            button { padding:10px; background:#007bff; border:none; color:white; cursor:pointer; }
        </style>
    </head>
    <body>
        <iframe src="http://${req.hostname}:3001"></iframe>
        <div class="controls">
            <input type="text" id="chat" placeholder="/register senha senha">
            <button onclick="sendChat()">Enviar Comando/Chat</button>
        </div>
        <script>
            function sendChat(){
                const msg = document.getElementById('chat').value;
                fetch('/chat', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({message:msg}) });
            }
        </script>
    </body>
    </html>
    `);
});

// Endpoint para chat
app.post('/chat', (req, res) => {
    if(isSpawned) bot.chat(req.body.message);
    res.sendStatus(200);
});

// Iniciar servidor
app.listen(CONFIG.webPort, () => {
    console.log(`Bot online no Render! Acesse o link do seu Web Service.`);
});

bot.on('kicked', (reason) => console.log("Expulso:", reason));
bot.on('error', (err) => console.log("Erro:", err));
