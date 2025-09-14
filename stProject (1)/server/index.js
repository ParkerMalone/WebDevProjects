'use strict'

const express = require('express');
const morgan = require('morgan');
const bodyParser = require('body-parser');

const DBAbstraction = require('./DBAbstraction');
const db = new DBAbstraction('./data/csLegends.sqlite');

const app = express();

app.use(morgan('dev'));
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

app.use(express.static('public'));

app.get('/legends', async (req, res) => {
    const allLegends = await db.getAllLegends();
    res.json(allLegends);
});

app.post('/legends', async (req, res) => {
    const firstName = req.body.firstName;
    const lastName = req.body.lastName;
    const birthDate = req.body.birthDate;
    const imageUrl = req.body.imageUrl;

    await db.insertLegend(firstName, lastName, birthDate, imageUrl);
    const allLegends = await db.getAllLegends();
    res.json(allLegends);
});

app.use((req, res) => {
    res.status(404).send(`<h2>Uh Oh!</h2><p>Sorry ${req.url} cannot be found here</p>`);
});

db.init()
    .then(() => {
        app.listen(53140, () => console.log('The server is up and running...'));
    })
    .catch(err => {
        console.log('Problem setting up the database');
        console.log(err);
    });