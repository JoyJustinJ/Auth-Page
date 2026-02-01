const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const url = require('url');

// Simple in-memory storage (replace with database later)
const users = new Map();
const sessions = new Map();

// Helper functions
function hashPassword(password) {
    return crypto.createHash('sha256').update(password).digest('hex');
}

function generateSessionId() {
    return crypto.randomBytes(32).toString('hex');
}

function parseBody(req) {
    return new Promise((resolve, reject) => {
        let body = '';
        req.on('data', chunk => body += chunk.toString());
        req.on('end', () => {
            try {
                resolve(JSON.parse(body));
            } catch (e) {
                resolve({});
            }
        });
        req.on('error', reject);
    });
}

function getCookie(req, name) {
    const cookies = req.headers.cookie;
    if (!cookies) return null;

    const cookie = cookies.split(';').find(c => c.trim().startsWith(name + '='));
    return cookie ? cookie.split('=')[1] : null;
}

function sendJSON(res, statusCode, data) {
    res.writeHead(statusCode, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Credentials': 'true'
    });
    res.end(JSON.stringify(data));
}

function sendFile(res, filePath, contentType) {
    fs.readFile(filePath, (err, content) => {
        if (err) {
            res.writeHead(404);
            res.end('File not found');
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content);
        }
    });
}

// Create HTTP server
const server = http.createServer(async (req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;

    // Handle CORS preflight
    if (req.method === 'OPTIONS') {
        res.writeHead(200, {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type'
        });
        res.end();
        return;
    }

    // API Routes
    if (pathname === '/api/register' && req.method === 'POST') {
        const body = await parseBody(req);
        const { username, email, password } = body;

        // Validation
        if (!username || !email || !password) {
            return sendJSON(res, 400, { success: false, message: 'All fields are required' });
        }

        if (username.length < 3) {
            return sendJSON(res, 400, { success: false, message: 'Username must be at least 3 characters' });
        }

        if (password.length < 6) {
            return sendJSON(res, 400, { success: false, message: 'Password must be at least 6 characters' });
        }

        // Check if user exists
        if (users.has(username)) {
            return sendJSON(res, 400, { success: false, message: 'Username already exists' });
        }

        // Create user
        const userId = users.size + 1;
        users.set(username, {
            id: userId,
            username,
            email,
            password: hashPassword(password),
            createdAt: new Date()
        });

        // Create session
        const sessionId = generateSessionId();
        sessions.set(sessionId, { userId, username });

        res.writeHead(200, {
            'Content-Type': 'application/json',
            'Set-Cookie': `sessionId=${sessionId}; HttpOnly; Max-Age=86400`
        });
        res.end(JSON.stringify({
            success: true,
            message: 'Registration successful',
            user: { id: userId, username }
        }));
    }
    else if (pathname === '/api/login' && req.method === 'POST') {
        const body = await parseBody(req);
        const { username, password } = body;

        if (!username || !password) {
            return sendJSON(res, 400, { success: false, message: 'Username and password are required' });
        }

        const user = users.get(username);
        if (!user || user.password !== hashPassword(password)) {
            return sendJSON(res, 401, { success: false, message: 'Invalid username or password' });
        }

        // Create session
        const sessionId = generateSessionId();
        sessions.set(sessionId, { userId: user.id, username: user.username });

        res.writeHead(200, {
            'Content-Type': 'application/json',
            'Set-Cookie': `sessionId=${sessionId}; HttpOnly; Max-Age=86400`
        });
        res.end(JSON.stringify({
            success: true,
            message: 'Login successful',
            user: { id: user.id, username: user.username }
        }));
    }
    else if (pathname === '/api/logout' && req.method === 'POST') {
        const sessionId = getCookie(req, 'sessionId');
        if (sessionId) {
            sessions.delete(sessionId);
        }

        res.writeHead(200, {
            'Content-Type': 'application/json',
            'Set-Cookie': 'sessionId=; HttpOnly; Max-Age=0'
        });
        res.end(JSON.stringify({ success: true, message: 'Logout successful' }));
    }
    else if (pathname === '/api/check-session' && req.method === 'GET') {
        const sessionId = getCookie(req, 'sessionId');
        const session = sessionId ? sessions.get(sessionId) : null;

        if (session) {
            sendJSON(res, 200, {
                loggedIn: true,
                user: { id: session.userId, username: session.username }
            });
        } else {
            sendJSON(res, 200, { loggedIn: false });
        }
    }
    // Serve static files
    else {
        let filePath = pathname === '/' ? '/index.html' : pathname;
        filePath = path.join(__dirname, filePath);

        const ext = path.extname(filePath);
        const contentTypes = {
            '.html': 'text/html',
            '.js': 'text/javascript',
            '.css': 'text/css',
            '.json': 'application/json',
            '.png': 'image/png',
            '.jpg': 'image/jpg',
            '.gif': 'image/gif',
            '.mp4': 'video/mp4'
        };

        const contentType = contentTypes[ext] || 'application/octet-stream';
        sendFile(res, filePath, contentType);
    }
});

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`\n🚀 Server is running on http://localhost:${PORT}`);
    console.log(`📝 Open your browser and navigate to http://localhost:${PORT}\n`);
    console.log(`✅ No npm dependencies required - using built-in Node.js modules!\n`);
});
