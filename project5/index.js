'use strict';

const express = require('express');
const morgan = require('morgan');
const bodyParser = require('body-parser');
const path = require('path');

const DBAbstraction = require('./DBAbstraction');

const dbPath = path.join(__dirname, 'public', 'TournamentTracker.db');
const db = new DBAbstraction(dbPath);

const app = express();
const handlebars = require('express-handlebars').create({ defaultLayout: 'main' });

app.engine('handlebars', handlebars.engine);
app.set('view engine', 'handlebars');

app.use(morgan('dev'));
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

app.use(express.static('public'));


app.get('/home', async (req, res) => {
    try {
        const games = await db.getGames({});
        res.render('tracker', { games });
    } catch (err) {
        res.status(500).send("Error loading tracker.");
    }
});

//add team
app.get('/teams/new', (req, res) => {
    res.render('addTeam');
});
app.post('/teams', async (req, res) => {
    try {
        await db.addTeam(req.body.team_name);
        res.redirect('/home');
    } catch (err) {
        res.status(500).send("Error adding team.");
    }
});

//add location
app.get('/locations/new', (req, res) => {
    res.render('addLocation');
});
app.post('/locations', async (req, res) => {
    try {
        await db.addLocation(req.body.location_name);
        res.redirect('/home');
    } catch (err) {
        res.status(500).send("Error adding location.");
    }
});

//add game
app.get('/games/new', (req, res) => {
    res.render('addGame');
});
app.post('/games', async (req, res) => {
    try {
        const { home_team_id, away_team_id, home_score, away_score, game_date, location_id } = req.body;
        await db.addGame(home_team_id, away_team_id, home_score, away_score, game_date, location_id);
        res.redirect('/home');
    } catch (err) {
        res.status(500).send("Error adding game.");
    }
});

//search
app.get('/games/search', async (req, res) => {
    try {
        const { q } = req.query;    
        //get results and trim, maybe also set to lower?
        if (!q || q.trim() === '') {
            return res.status(400).send("issue with search parameter");
        }

        const results = await db.search(q.trim());
        res.render('searchResults', {
            query: q,
            teams: results.teams,
            locations: results.locations,
            games: results.games
        });
    } catch (err) {
        console.error("search error:", err);
        res.status(500).send("DB error");
    }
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
