'use strict' 
 
const express = require('express'); 
const morgan = require('morgan'); 
const sqlite3 = require('sqlite3');
const bodyParser = require('body-parser'); 
 
const path = require('path'); 
 
const app = express();
const dbPath = path.join(__dirname, 'data', 'courses.db');
const db = new sqlite3.Database(dbPath);
 
app.use(morgan('dev')); 
app.use(bodyParser.json());

app.post('/courses', async (req, res) => {
    const { Code, Title, Semester, Year, Professor, Grade } = req.body;
    if (!Code || !Title || !Semester || !Year || !Professor || !Grade) {
        return res.status(400).json({ error: 'issue with parameters, all required' });
    }

    const query = `INSERT INTO Courses (Code, Title, Semester, Year, Professor, Grade) VALUES (?, ?, ?, ?, ?, ?)`;
    db.run(query, [Code, Title, Semester, Year, Professor, Grade], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(200).json({ id: this.lastID, Code, Title, Semester, Year, Professor, Grade });
    });
});

app.get('/courses', (req, res) => {
    db.all('SELECT * FROM Courses', [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.get('/courses/:semester/:year', (req, res) => {
    let semester = req.params.semester;
    let year = req.params.year;

    //this took me far too long to figure out
    semester = semester.charAt(0).toUpperCase() + semester.slice(1).toLowerCase();

    db.all('SELECT * FROM Courses WHERE Semester = ? AND Year = ?', [semester, year], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.get('/courses/gpa', (req, res) => {
    const gradePoints = { A: 4.0, B: 3.0, C: 2.0, D: 1.0, F: 0.0 };
    db.all('SELECT Grade FROM Courses', [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        
        const grades = rows.map(row => gradePoints[row.Grade] || 0);    //push to map converted from gradePoints to value
        if (grades.length === 0) return res.json({ gpa: 0.0 }); //if none return 0
        
        const gpa = grades.reduce((sum, val) => sum + val, 0) / grades.length;  //reduce to 1 value average
        res.json({ gpa: gpa.toFixed(2) });
    });
});


app.use((req, res) => { 
    res.status(404).send(`<h2>Uh Oh!</h2><p>Sorry ${req.url} cannot be found here</p>`); 
}); 
 
app.listen(53140, () => console.log('The server is up and running...')); 