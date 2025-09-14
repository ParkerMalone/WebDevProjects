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
                        reject(err)
                    }
                }
            });
        });
    }

    createTables() {
        const sql = ` 
            CREATE TABLE IF NOT EXISTS 'CSLegends' (  
                'Id' INTEGER,  
                'FirstName' TEXT,  
                'LastName' TEXT,  
                'BirthDate' TEXT, 
                'ImageUrl' TEXT, 
                PRIMARY KEY('Id') 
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

    insertLegend(firstName, lastName, birthDate, imageUrl) {
        const sql = 'INSERT INTO CSLegends (FirstName, LastName, BirthDate, ImageUrl) VALUES (?, ?, ?, ?);';
        return new Promise((resolve, reject) => {
            this.db.run(sql, [firstName, lastName, birthDate, imageUrl], (err) => {
                if (err) {
                    reject(err);
                } else {
                    resolve();
                }
            });
        });
    }

    getAllLegends() {
        const sql = ` 
            SELECT Id, FirstName, LastName, BirthDate, ImageUrl 
            FROM CSLegends
            ORDER BY LastName, FirstName; 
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