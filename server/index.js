var express = require('express');
require('dotenv').config();
var path = require('path');
var env = require('./utils/env');

var api = require('./api/api');


var app = express();
var PORT = 4000;


app.use('/api/', api);

var NODE_ENV = env('NODE_ENV', 'development');

console.log(" - Running Production ");
app.use('', express.static(path.join(__dirname, 'public')));

app.listen(PORT, function() {
    console.log(' - Listening on ' + PORT);
});