import mysql2 from "mysql2";
import chalk from "chalk";

const db = mysql2.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "4k"
});

db.connect((err) => {
    if (err) {
        console.error("Database connection failed: " + err);
        return;
    }
    console.log(chalk.yellow("Database successfully connected"));
});

export default db;
