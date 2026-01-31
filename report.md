# Project Report: Full-Stack Calculator Application

**Author:** [Prachi Ishwarkar]  
**Date:** December 2025  
**Technologies:** Node.js, Express, SQLite, HTML5, CSS3, JavaScript

---

## 1. Project Overview
This project is a fully functional web-based calculator. Unlike a standard calculator, this version uses a **Client-Server architecture**. 
* The **Frontend** handles user input and UI rendering.
* The **Backend** processes the mathematical logic.
* The **Database** stores a persistent history of all calculations.



[Image of client server architecture diagram]


---

## 2. System Architecture
The application follows the flow below:
1. User enters an expression (e.g., `10 + 20`).
2. The Frontend sends a **JSON POST request** to the Node.js server.
3. The Server calculates the result and saves the record into an **SQLite database**.
4. The Server sends the result back to the UI.
5. The UI updates the display and refreshes the history list.

---

## 3. Source Code

### 3.1 Frontend (index.html)
```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Full-Stack Calculator</title>
    <style>
        body { font-family: sans-serif; display: flex; justify-content: center; padding-top: 50px; background: #f4f4f4; }
        .calc-container { background: white; padding: 20px; border-radius: 8px; box-shadow: 0 4px 10px rgba(0,0,0,0.1); }
        input { width: 100%; height: 40px; margin-bottom: 10px; text-align: right; font-size: 1.2rem; }
        .buttons { display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px; }
        button { padding: 15px; font-size: 1rem; cursor: pointer; border: 1px solid #ccc; }
        .history { margin-top: 20px; font-size: 0.9rem; color: #555; }
    </style>
</head>
<body>
    <div class="calc-container">
        <input type="text" id="display" disabled>
        <div class="buttons">
            <button onclick="appendValue('7')">7</button>
            <button onclick="appendValue('8')">8</button>
            <button onclick="appendValue('9')">9</button>
            <button onclick="clearDisplay()">C</button>
            <button onclick="appendValue('4')">4</button>
            <button onclick="appendValue('5')">5</button>
            <button onclick="appendValue('6')">6</button>
            <button onclick="appendValue('*')">*</button>
            <button onclick="appendValue('1')">1</button>
            <button onclick="appendValue('2')">2</button>
            <button onclick="appendValue('3')">3</button>
            <button onclick="appendValue('-')">-</button>
            <button onclick="appendValue('0')">0</button>
            <button onclick="appendValue('/')">/</button>
            <button onclick="appendValue('+')">+</button>
            <button onclick="calculate()" style="background: #28a745; color: white;">=</button>
        </div>
        <div class="history" id="history">
            <strong>Recent History:</strong>
            <ul id="historyList"></ul>
        </div>
    </div>

    <script>
        let display = document.getElementById('display');

        function appendValue(val) { display.value += val; }
        function clearDisplay() { display.value = ''; }

        async function calculate() {
            const expression = display.value;
            // Send the math expression to our Backend
            const response = await fetch('http://localhost:3000/calculate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ expression })
            });
            const data = await response.json();
            display.value = data.result;
            loadHistory();
        }

        async function loadHistory() {
            const response = await fetch('http://localhost:3000/history');
            const history = await response.json();
            const list = document.getElementById('historyList');
            list.innerHTML = history.map(h => `<li>${h.expression} = ${h.result}</li>`).join('');
        }
        
        window.onload = loadHistory;
    </script>
</body>
</html>
```

### 3.2 Backend (server.js)
```javascript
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

---

## 4. Database Schema
The project uses a relational database table named `history` to keep track of calculations:

| Column | Data Type | Description |
| :--- | :--- | :--- |
| id | INTEGER | Primary Key (Auto-increment) |
| expression | TEXT | The math problem (e.g., "5+5") |
| result | TEXT | The calculated answer (e.g., "10") |

---

## 5. Setup Instructions
To run this project locally, follow these steps:

1. **Initialize Project:**
   ```bash
   npm init -y
   npm install express cors sqlite3
   ```

2. **Run Server:**
   ```bash
   node server.js
   ```

3. **Launch Application:**
   Open `index.html` in any modern web browser.

---