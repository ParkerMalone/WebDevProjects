'use strict' 
 
const express = require('express'); 
const morgan = require('morgan'); 
 
const app = express(); 
 
app.use(morgan('dev')); 
app.use(express.static('public')); 
 
app.use((req, res) => { 
    res.status(404).send(`<h2>Uh Oh!</h2><p>Sorry ${req.url} cannot be found here</p>`); 
}); 
 
app.listen(53140, () => console.log('The server is up and running...'));