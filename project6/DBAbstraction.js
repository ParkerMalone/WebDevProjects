const sqlite3 = require('sqlite3').verbose();

class DBAbstraction {
    constructor(dbPath) {
        this.db = new sqlite3.Database(dbPath, (err) => {
            if (err) {
                console.error("Error opening db", err.message);
            } else {
                console.log("DB Opened");
            }
        });
    }
    //add check and maybe find way to get error for check if home & away team if same
    init() {
        return new Promise((resolve, reject) => {
            this.db.serialize(() => {
                this.db.run(`CREATE TABLE IF NOT EXISTS Teams (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT UNIQUE NOT NULL
                )`);

                this.db.run(`CREATE TABLE IF NOT EXISTS Locations (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT UNIQUE NOT NULL
                )`);

                this.db.run(`CREATE TABLE IF NOT EXISTS Games (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    home_team_id INTEGER NOT NULL,
                    away_team_id INTEGER NOT NULL,
                    home_score INTEGER DEFAULT 0,
                    away_score INTEGER DEFAULT 0,
                    game_date TEXT NOT NULL,
                    location_id INTEGER NOT NULL,
                    FOREIGN KEY (home_team_id) REFERENCES Teams(id),
                    FOREIGN KEY (away_team_id) REFERENCES Teams(id),
                    FOREIGN KEY (location_id) REFERENCES Locations(id),
                    CHECK (home_team_id <> away_team_id)
                )`, (err) => {
                    if (err) reject(err);
                    else resolve();
                });
            });
        });
    }

    addGame(game) {
        return new Promise((resolve, reject) => {
            const sql = `
                INSERT INTO Games (home_team_id, away_team_id, home_score, away_score, game_date, location_id, tournament_id)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `;
            const params = [
                game.home_team_id,
                game.away_team_id,
                game.home_score,
                game.away_score,
                game.game_date,
                game.location_id,
                game.tournament_id
            ];
            this.db.run(sql, params, function(err) {
                if (err) reject(err);
                else resolve(this.lastID);
            });
        });
    }
    
    addTeam(name, id) {
        return new Promise((resolve, reject) => {
            this.db.run(`INSERT INTO Teams (name, tournament_id) VALUES (?, ?)`, [name, id], function(err) {
                if (err) reject(err);
                else resolve(this.lastID);
            });
        });
    }
    
    addLocation(name) {
        return new Promise((resolve, reject) => {
            this.db.run(`INSERT INTO Locations (name) VALUES (?)`, [name], function(err) {
                if (err) reject(err);
                else resolve(this.lastID);
            });
        });
    }

    getGames() {
        return new Promise((resolve, reject) => {
            const sql = `
                SELECT Games.id, t1.name AS home_team, t2.name AS away_team,
                       Games.home_score, Games.away_score, Games.game_date,
                       Locations.name AS location
                FROM Games
                JOIN Teams t1 ON Games.home_team_id = t1.id
                JOIN Teams t2 ON Games.away_team_id = t2.id
                JOIN Locations ON Games.location_id = Locations.id
                ORDER BY Games.game_date DESC
            `;
            this.db.all(sql, [], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    }

    getTournamentById(id) {
        return new Promise((resolve, reject) => {
            this.db.get(`SELECT * FROM Tournament WHERE id = ?`, [id], (err, row) => {
                if (err) reject(err);
                else resolve(row);
            });
        });
    }

    getGamesForTournament(tournamentId) {
        return new Promise((resolve, reject) => {
            const sql = `
                SELECT Games.*, t1.name AS home_team, t2.name AS away_team, Locations.name AS location
                FROM Games
                JOIN Teams t1 ON Games.home_team_id = t1.id
                JOIN Teams t2 ON Games.away_team_id = t2.id
                JOIN Locations ON Games.location_id = Locations.id
                WHERE Games.tournament_id = ?
                ORDER BY Games.game_date ASC
            `;
            this.db.all(sql, [tournamentId], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    }

    getAllTournaments() {
        return new Promise((resolve, reject) => {
            this.db.all(`SELECT * FROM Tournament`, (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    }

    getAllTeams() {
        return new Promise((resolve, reject) => {
            this.db.all(`SELECT * FROM Teams`, [], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    }

    getAllLocations() {
        return new Promise((resolve, reject) => {
            this.db.all(`SELECT * FROM Locations`, [], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    }

    registerUser(username, hashedPassword) {
        const sql = 'INSERT INTO Users (username, hashed_password) VALUES (?, ?)';
        return new Promise((resolve, reject) => {
            this.db.run(sql, [username, hashedPassword], (err) => {
                if (err) reject(err);
                else resolve();
            });
        });
    }

    getUserByUsername(username) {
        const sql = 'SELECT username, hashed_password FROM Users WHERE username = ?';
        return new Promise((resolve, reject) => {
            this.db.get(sql, [username], (err, row) => {
                if (err) reject(err);
                else resolve(row);
            });
        });
    }

    getGameById(id) {
        return new Promise((resolve, reject) => {
            const sql = `
                SELECT Games.*, t1.name AS home_team, t2.name AS away_team, Locations.name AS location
                FROM Games
                JOIN Teams t1 ON Games.home_team_id = t1.id
                JOIN Teams t2 ON Games.away_team_id = t2.id
                JOIN Locations ON Games.location_id = Locations.id
                WHERE Games.id = ?
            `;
            this.db.get(sql, [id], (err, row) => {
                if (err) reject(err);
                else resolve(row);
            });
        });
    }
    
    //update existing game
    updateGame(id, updatedGame) {
        return new Promise((resolve, reject) => {
            const sql = `
                UPDATE Games SET 
                    game_date = ?,
                    home_team_id = ?, 
                    home_score = ?, 
                    away_team_id = ?, 
                    away_score = ?, 
                    location_id = ?
                WHERE id = ?
            `;
            const params = [
                updatedGame.game_date,
                updatedGame.home_team_id,
                updatedGame.home_score,
                updatedGame.away_team_id,
                updatedGame.away_score,
                updatedGame.location_id,
                id
            ];
    
            this.db.run(sql, params, function (err) {
                if (err) reject(err);
                else resolve();
            });
        });
    }
    
    deleteGame(id) {
        return new Promise((resolve, reject) => {
            this.db.run('DELETE FROM Games WHERE id = ?', [id], function (err) {
                if (err) reject(err);
                else resolve();
            });
        });
    }

    addTournament(name, startDate, endDate) {
        return new Promise((resolve, reject) => {
            const sql = `
                INSERT INTO Tournament (tournament_name, start_date, end_date)
                VALUES (?, ?, ?)
            `;
            this.db.run(sql, [name, startDate, endDate], function(err) {
                if (err) reject(err);
                else resolve(this.lastID);
            });
        });
    }

    //this felt kind of like a janky way to do it but I couldnt figure out a way to do it all at once
    search(queryStr) {
        const likeStr = `%${queryStr}%`;

        const searchTeams = () => new Promise((resolve, reject) => {
            this.db.all(`SELECT id, name FROM Teams WHERE name LIKE ?`, [likeStr], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });

        const searchLocations = () => new Promise((resolve, reject) => {
            this.db.all(`SELECT id, name FROM Locations WHERE name LIKE ?`, [likeStr], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });

        const searchGames = () => new Promise((resolve, reject) => {
            const sql = `
                SELECT Games.id, t1.name AS home_team, t2.name AS away_team,
                       Games.home_score, Games.away_score, Games.game_date,
                       Locations.name AS location
                FROM Games
                JOIN Teams t1 ON Games.home_team_id = t1.id
                JOIN Teams t2 ON Games.away_team_id = t2.id
                JOIN Locations ON Games.location_id = Locations.id
                WHERE t1.name LIKE ?
                   OR t2.name LIKE ?
                   OR Locations.name LIKE ?
                   OR Games.game_date LIKE ?`;
            this.db.all(sql, [likeStr, likeStr, likeStr, likeStr], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });

        return Promise.all([
            searchTeams(),
            searchLocations(),
            searchGames()
        ]).then(([teams, locations, games]) => ({
            teams,
            locations,
            games
        }));
    }
}

module.exports = DBAbstraction;