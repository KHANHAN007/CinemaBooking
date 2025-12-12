const jsonServer = require('json-server');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const server = jsonServer.create();
const router = jsonServer.router(path.join(__dirname, 'db.json'));
const middlewares = jsonServer.defaults();