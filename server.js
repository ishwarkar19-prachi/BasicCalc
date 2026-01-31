const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json()); // This replaces body-parser

const db = new sqlite3.Database(':memory:'); // Using memory for faster testing

db.serialize(() => {
    db.run("CREATE TABLE history (expression TEXT, result TEXT)");
});

// TEST ROUTE: Open http://localhost:3000/test in browser
app.get('/test', (req, res) => {
    res.send("Server is ALIVE and working!");
});

app.post('/calculate', (req, res) => {
    console.log("Received data:", req.body); // This will show in your terminal
    const { expression } = req.body;
    try {
        const result = eval(expression).toString();
        db.run("INSERT INTO history (expression, result) VALUES (?, ?)", [expression, result]);
        res.json({ result });
    } catch (e) {
        res.status(400).json({ result: "Error" });
    }
});

app.get('/history', (req, res) => {
    db.all("SELECT * FROM history LIMIT 10", (err, rows) => {
        res.json(rows || []);
    });
});

app.listen(3000, () => {
    console.log('------------------------------------------');
    console.log('SERVER STARTED AT: http://localhost:3000');
    console.log('Try visiting http://localhost:3000/test');
    console.log('------------------------------------------');
});