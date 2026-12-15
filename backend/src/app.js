import express from 'express';
import fs from 'fs';
import { Pool } from 'pg';

const app = express();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//THE GETS
//index.html
app.get("/", (req, res) => {
    var index=fs.readFileSync("../frontend/public/login.html", "utf8");

    res.status(200).type("text/html").send(index);

    console.log("SENT index.html to CLIENT ---", req.socket.remoteAddress.split(":")[3])
});

//app.js
app.get("/app.js", (req, res) => {
    var javascript = fs.readFileSync("../frontend/public/app.js", "utf8");

    res.status(200).type("application/javascript").send(javascript);

    console.log("SENT app.js to CLIENT ---", req.socket.remoteAddress.split(":")[3])
});

//styles.css
app.get("/styles.css", (req, res) => {
    var stylesheet = fs.readFileSync("../frontend/public/styles.css", "utf8");

    res.status(200).type("text/css").send(stylesheet);

    console.log("SENT styles.css to CLIENT ---", req.socket.remoteAddress.split(":")[3])
});

//THE POSTS
app.post("/login", (req, res) => {
    var {username, password} = req.body;

    console.log(username, password);
    
    var index=fs.readFileSync("../frontend/public/dashboard.html", "utf8");

    res.status(200).type("text/html").send(index);
});


export default app;