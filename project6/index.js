'use strict';


const express = require('express');
const morgan = require('morgan');
const bodyParser = require('body-parser');
const path = require('path');


const DBAbstraction = require('./DBAbstraction');


const dbPath = path.join(__dirname, 'public', 'TournamentTracker.db');
const db = new DBAbstraction(dbPath);
const bcrypt = require('bcrypt');
const app = express();
const handlebars = require('express-handlebars').create({ defaultLayout: 'main' });


app.engine('handlebars', handlebars.engine);
app.set('view engine', 'handlebars');


const session = require('express-session');


app.use(session({
    secret: 'Mark-Mahoney',
    resave: false,
    saveUninitialized: true
}));


app.use(morgan('dev'));
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());


app.use(express.static('public'));

//register
app.post('/register', async (req, res) => {
    const { username, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    try {
        await db.registerUser(username, hashedPassword);
        req.session.user = username;
        res.redirect('/login');
    } catch (err) {
        res.status(500).send("Username might already exist.");
    }
});

//login
app.get('/login', (req, res) => {
    res.render('login', { user: req.session.user });
});
app.post('/login', async (req, res) => {
    const { username, password } = req.body;
    const user = await db.getUserByUsername(username);
    if (user && await bcrypt.compare(password, user.hashed_password)) {
        req.session.user = username;
        res.redirect('/home');
    } else {
        res.status(401).send("Invalid credentials.");
    }
});

//add tournament (from home page)
app.post('/tournaments/add', async (req, res) => {
    if (!req.session.user) {
        return res.redirect('/login');
    }

    const { tournament_name, start_date, end_date } = req.body;

    try {
        await db.addTournament(tournament_name, start_date, end_date);
        res.redirect('/home');
    } catch (err) {
        console.error("Error adding tournament:", err);
        res.status(500).send("Failed to add tournament");
    }
});

//home page
app.get('/home', async (req, res) => {
    try {
        const tournaments = await db.getAllTournaments();
        res.render('tracker', { tournaments, user: req.session.user });
    } catch (err) {
        res.status(500).send("Error loading tracker.");
    }
});

//logout
app.post('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/home');
    });
});


//get tournament with id
app.get('/tournaments/:id', async (req, res) => {
    try {
        const tournamentId = req.params.id;
        const tournament = await db.getTournamentById(tournamentId);
        const games = await db.getGamesForTournament(tournamentId);


        if (!tournament) {
            return res.status(404).send("Tournament not found");
        }


        res.render('tournamentGames', { tournament, games, user: req.session.user });
    } catch (err) {
        console.error("Error fetching tournament games:", err);
        res.status(500).send("Server error");
    }
});


//add team (tournament spesific)
app.get('/tournaments/:id/add-team', (req, res) => {
    res.render('addTeam', { tournamentId: req.params.id });
});
app.post('/tournaments/:id/add-team', async (req, res) => {
    const { team_name } = req.body;
    const tournamentId = req.params.id;
    await db.addTeam(team_name, tournamentId);
    res.redirect(`/tournaments/${req.params.id}`);
});


//add location (made this non tournament spesific, but you still have to access it through a tournament view)
app.get('/locations/add', (req, res) => {
    res.render('addLocation');
});
app.post('/locations/add', async (req, res) => {
    const { location_name } = req.body;
    await db.addLocation(location_name);
    res.redirect('/home');
});


//add game (tournament spesific)
app.get('/tournaments/:id/add-game', async (req, res) => {
    const tournamentId = req.params.id;
    const teams = await db.getAllTeams();
    const locations = await db.getAllLocations();
    res.render('addGame', { tournamentId, teams, locations });
});

//edit game
app.get('/games/:id/edit', async (req, res) => {
    if (!req.session.user) return res.redirect('/login');

    const gameId = req.params.id;
    const game = await db.getGameById(gameId);
    if (!game) return res.status(404).send('Game not found');

    res.render('editGame', { game, user: req.session.user });
});
app.post('/games/:id/edit', async (req, res) => {
    if (!req.session.user) return res.redirect('/login');

    const gameId = req.params.id;
    const { home_team_id, away_team_id, home_score, away_score, game_date, location_id } = req.body;

    try {
        await db.updateGame(gameId, { home_team_id, away_team_id, home_score, away_score, game_date, location_id });
        const tournamentId = req.body.tournament_id;
        res.redirect(`/tournaments/${tournamentId}`);
    } catch (err) {
        console.error("error updating game:", err);
        res.status(500).send("error updating game");
    }
});

//add game
app.post('/tournaments/:id/add-game', async (req, res) => {
    const tournamentId = req.params.id;
    const { home_team_id, away_team_id, home_score, away_score, game_date, location_id } = req.body;

    await db.addGame({ home_team_id, away_team_id, home_score, away_score, game_date, location_id, tournament_id: tournamentId });

    res.redirect(`/tournaments/${tournamentId}`);
});

//delete game
app.post('/games/:id/delete', async (req, res) => {
    if (!req.session.user) return res.redirect('/login');

    const gameId = req.params.id;
    try {
        await db.deleteGame(gameId);
        res.redirect(`/tournaments/home`);
    } catch (err) {
        console.error("Error deleting game:", err);
        res.status(500).send("Could not delete game.");
    }
});


//search
app.get('/games/search', async (req, res) => {
    try {
        const { q } = req.query;    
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
