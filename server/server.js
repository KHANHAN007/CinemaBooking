const jsonServer = require('json-server');
const cors = require('cors');
const path = require('path');
const { json } = require('stream/consumers');
require('dotenv').config();

const server = jsonServer.create();
const router = jsonServer.router(path.join(__dirname, 'db.json'));
const middlewares = jsonServer.defaults();

const PORT = process.env.PORT || 5000;

server.use(cors({
    origin: ['http://localhost:5000', 'http://localhost:5173'],
    credentials: true,
}));

server.use(jsonServer.bodyParser);
server.use(middlewares);

// Routes
server.use('/api', router);

// Start server
server.listen(PORT, () => {
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
    console.log(`📊 Database: db.json`);
    console.log(`🔗 API endpoint: http://localhost:${PORT}/api`);
});

module.exports = server;
