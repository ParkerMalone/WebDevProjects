const sqlite3 = require('sqlite3');

class DBAbstraction {
    constructor(fileName) {
        this.fileName = fileName;
    }

    init() {
        return new Promise((resolve, reject) => {
            this.db = new sqlite3.Database(this.fileName, async (err) => {
                if (err) {
                    reject(err);
                } else {
                    try {
                        await this.createTables();
                        resolve();
                    } catch (err) {
                        reject(err);
                    }
                }
            });
        });
    }

    createTables() {
        const sql = `
            CREATE TABLE IF NOT EXISTS 'Videos' (
                'Id' INTEGER PRIMARY KEY AUTOINCREMENT,
                'Title' TEXT NOT NULL,
                'YoutubeURL' TEXT NOT NULL
            );
        `;
        return new Promise((resolve, reject) => {
            this.db.exec(sql, (err) => {
                if (err) {
                    reject(err);
                } else {
                    resolve();
                }
            });
        });
    }

    insertVideo(title, youtubeURL) {
        const sql = 'INSERT INTO Videos (Title, YoutubeURL) VALUES (?, ?);';
        return new Promise((resolve, reject) => {
            this.db.run(sql, [title, youtubeURL], function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve(this.lastID);
                }
            });
        });
    }

    getAllVideos() {
        const sql = `
            SELECT Id, Title, YoutubeURL
            FROM Videos
            ORDER BY Id DESC;
        `;
        return new Promise((resolve, reject) => {
            this.db.all(sql, [], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }
}

module.exports = DBAbstraction;
