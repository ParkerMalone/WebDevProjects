'use strict' 
 
const express = require('express'); 
const morgan = require('morgan'); 
const bodyParser = require("body-parser"); 
const fs = require('fs');
const path = require('path');
 
const app = express(); 
 
app.use(morgan('dev')); 
app.use(bodyParser.urlencoded({ extended: false })); 
app.use(bodyParser.json()); 

let dictionary = [];
 
app.get('/random/int', (req, res) => {
    const randomInt = Math.floor(Math.random() * Number.MAX_SAFE_INTEGER);
    res.json({ randomInt });
});

app.get('/random/int/group-of/:count', (req, res) => {
    const count = parseInt(req.params.count);

    if (isNaN(count) || count <= 0) {
        return res.status(400).json({ error: 'bad param' });
    }
    
    const randomInts = Array.from({ length: count }, () => Math.floor(Math.random() * Number.MAX_SAFE_INTEGER));
    res.json({ randomInts });
});

app.get('/random/int/between/:low/:high', (req, res) => {
    const low = parseInt(req.params.low);
    const high = parseInt(req.params.high);
    
    if (isNaN(low) || isNaN(high) || low >= high || low < 0) { 
        return res.status(400).json({ error: 'bad param' });
    }
    
    const randomInt = Math.floor(Math.random() * (high - low)) + low;   //inclusive low & exclusive high
    res.json({ randomInt });
});

app.get('/random/int/between/:low/:high/group-of/:count', (req, res) => {
    const low = parseInt(req.params.low);
    const high = parseInt(req.params.high);
    const count = parseInt(req.params.count);
    
    if (isNaN(low) || isNaN(high) || isNaN(count) || low >= high || low < 0 || count <= 0) {
        return res.status(400).json({ error: 'bad param' });
    }
    
    const randomInts = Array.from({ length: count }, () => Math.floor(Math.random() * (high - low)) + low);
    res.json({ randomInts });
});

app.get('/random/word', (req, res) => {
    const randomIndex = Math.floor(Math.random() * dictionary.length - 1);
    res.json({ word: dictionary[randomIndex] });
});

app.get('/random/words/:count', (req, res) => {
    const count = parseInt(req.params.count);

    if (isNaN(count) || count <= 0 || count > dictionary.length) {
        return res.status(400).json({ error: 'bad param' });
    }

    const randomWords = new Set();
    while (randomWords.size < count) {
        const randomIndex = Math.floor(Math.random() * dictionary.length);
        randomWords.add(dictionary[randomIndex]);
    }

    res.json({ words: Array.from(randomWords) });

});

app.get('/random/words/minLength/:minimumLength/count/:count', (req, res) => {
    const minimumLength = parseInt(req.params.minimumLength);
    const count = parseInt(req.params.count);

    if (isNaN(count) || isNaN(minimumLength) || count <= 0 || minimumLength <= 0 || count > dictionary.length) {
        return res.status(400).json({ error: 'bad param' });
    }

    const filteredWords = dictionary.filter(word => word.length >= minimumLength);

    if (count > filteredWords.length) {
        return res.status(400).json({ error: 'not enough words of length over minimum' });
    }

    const randomWords = new Set();
    while (randomWords.size < count) {
        const randomIndex = Math.floor(Math.random() * filteredWords.length);
        randomWords.add(filteredWords[randomIndex]);
    }

    res.json({ words: Array.from(randomWords) });

});

app.post('/random/group/:numGroups', (req, res) => {
    const numGroups = parseInt(req.params.numGroups);
    const { ungroupedData } = req.body;

    if (!Array.isArray(ungroupedData)) {
        return res.status(400).json({ error: 'not an array' });
    }

    if (numGroups <= 0 || numGroups > ungroupedData.length) {
        return res.status(400).json({ error: 'issue with number of groups' });
    }

    //https://stackoverflow.com/questions/2450954/how-to-randomize-shuffle-a-javascript-array
    let currentIndex = ungroupedData.length;
    while (currentIndex != 0) {
        let randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex--;

        [ungroupedData[currentIndex], ungroupedData[randomIndex]] = [ungroupedData[randomIndex], ungroupedData[currentIndex]];
    }

    const groups = Array.from({ length: numGroups }, () => []);     //array of groups sized by numGroups

    //not quite sure why its returning them all in different index lines rather than the same like your example
    let index = 0;
    for (const data of ungroupedData) {
        groups[index].push(data);
        index = (index + 1) % numGroups;
    }

    res.json({ groupedData: groups });
});

app.use((req, res) => { 
    res.status(404).send(`<h2>Uh Oh!</h2><p>Sorry ${req.url} cannot be found here</p>`); 
}); 


function readFile(txtFilePath) {
    return new Promise((resolve, reject) => {
        fs.readFile(txtFilePath, 'utf-8', (err, data) => {
            if (err) {
                reject(err);
            } else {
                resolve(data.split('\n').map(line => line.trim()).filter(line => line.length > 0));
            }
        });
    });
}

(async () => {
    try {
        dictionary = await readFile(path.join(__dirname, 'bigDictionary.txt'));
        console.log('success reading file');
    } catch (error) {
        console.error('error reading file', error);
    }
})();
 
app.listen(53140, () => console.log('The server is up and running...'));