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

module.exports = server;
