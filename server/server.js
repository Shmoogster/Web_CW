import express from 'express';
import path from 'path';
import fs from 'fs';
import https from 'https';
import { fileURLToPath } from 'url';

 const __filename = fileURLToPath(import.meta.url);
 const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;
const PATH = '../html';

app.use(express.static(path.join(__dirname, PATH))); // HTML файлы
app.use('/styles', express.static(path.join(__dirname, '../styles'))); // CSS файлы
app.use('/scripts', express.static(path.join(__dirname, '../scripts'))); // JS файлы
app.use('/objects', express.static(path.join(__dirname, '../objects')));
app.use('/sounds', express.static(path.join(__dirname, '../sounds'))); // Звуковые файлы
app.use('/pagesJS', express.static(path.join(__dirname, '../pagesJS'))); // JS для страниц
app.use('/map', express.static(path.join(__dirname, '../map'))); // карты
app.use(express.json());

// Маршруты для HTML страниц
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, PATH, './start_page.html'));
});

app.get('/game', (req, res) => {
    res.sendFile(path.join(__dirname, PATH, './game.html'));
});

app.get('/lose', (req, res) => {
    res.sendFile(path.join(__dirname, PATH, './lose.html'));
});

app.get('/won', (req, res) => {
    res.sendFile(path.join(__dirname, PATH, './won.html'));
});

app.get('/records', (req, res) => {
    res.sendFile(path.join(__dirname, PATH, './records.html'));
});

//Обработка 404
app.use((req, res) => {
    res.status(404).send('Page not found');
});

const sslOptions = {
    key: fs.readFileSync(path.join(__dirname, 'ssl/key.pem')),
    cert: fs.readFileSync(path.join(__dirname, 'ssl/cert.pem'))
};

https.createServer(sslOptions, app).listen(PORT, () => {
    console.log(`HTTPS Server running on https://localhost:${PORT}`);
});