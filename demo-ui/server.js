#!/usr/bin/env node

// Simple HTTP server for the demo UI
import { createServer } from 'http';
import { readFile } from 'fs/promises';
import { join, extname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const PORT = process.env.PORT || 3000;

const mimeTypes = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'text/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml'
};

const server = createServer(async (req, res) => {
    try {
        // Default to index.html
        let filePath = req.url === '/' ? '/index.html' : req.url;
        filePath = join(__dirname, filePath);

        const ext = extname(filePath);
        const contentType = mimeTypes[ext] || 'text/plain';

        const content = await readFile(filePath);
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(content);
    } catch (error) {
        if (error.code === 'ENOENT') {
            res.writeHead(404);
            res.end('404 Not Found');
        } else {
            res.writeHead(500);
            res.end('500 Internal Server Error');
        }
    }
});

server.listen(PORT, () => {
    console.log('\n🎨 HauntForge Demo UI Server');
    console.log('━'.repeat(50));
    console.log(`\n✨ Server running at: http://localhost:${PORT}`);
    console.log('\n📖 Open your browser and visit the URL above');
    console.log('\n💡 Press Ctrl+C to stop the server\n');
});
