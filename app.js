'use strict';

const fs = require('fs');
const express = require('express');
const {join} = require('path');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');

// Load envs from .env file
if (fs.existsSync('./.env')) {
    require('dotenv').config();
}

const config = require('./config');
const routes = require('./routes');
const cors = require('cors');
const Logger = require('./utils/logger');
const {debug} = new Logger();

require("./crons/recurring_tasks")

debug('Starting app with NODE_ENV=%s', config.env);

// Initialize the app
let app = express();
app.use(cors());

let corsOptions = {
    credentials: true,
    optionsSuccessStatus: 200 // some legacy browsers (IE11, various SmartTVs) choke on 204
};
let corsOptionsDelegate = function (req, callback) {
    corsOptions.origin = true;
    callback(null, corsOptions); // callback expects two parameters: error and options
};

app.use(cors(corsOptionsDelegate));

// View engine setup
app.set('views', join(__dirname, 'views'));
app.set('view engine', 'pug');

if (config.env === 'development') {
    app.use(morgan('dev'));
}

app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use(cookieParser());

app.use(function (req, res, next) {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
    next();
});

// Load routes
routes(app);

app.use(redirectUnmatched);

function redirectUnmatched(req, res) {
   
    let match = req.originalUrl.match(/admin/g);
    if (match) {
        res.redirect("/admin");
    } else {
        res.redirect("/");
    }
}

module.exports = app;
