'use strict';

const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const bodyParser = require('body-parser');
const DBAbstraction = require('./DBAbstraction');
const path = require('path');

const db = new DBAbstraction('./data/videos.db');
const app = express();

app.use(morgan('dev'));
app.use(bodyParser.json());
app.use(express.static('public'));

app.use(cors());
app.use(express.static(path.join(__dirname, '../client/dist')));

//get videos for list
app.get('/videos', async (req, res) => {
    try {
        const allVideos = await db.getAllVideos();
        res.json(allVideos);
    } catch (err) {
        res.status(500).send('Error retrieving videos');
    }
});

//add video
app.post('/videos', async (req, res) => {
    const { title, url } = req.body;
    if (!title || !url) {
        return res.status(400).send('Missing title or url');
    }

    try {
        await db.insertVideo(title, url);
        const allVideos = await db.getAllVideos();
        const newVideo = allVideos[allVideos.length - 1];
        res.json(newVideo);
    } catch (err) {
        console.error(err);
        res.status(500).send('Failed to add video');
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
