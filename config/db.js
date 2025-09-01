import pkg from 'pg';
import chalk from "chalk";

const { Pool } = pkg;

const db = new Pool({
    host: "localhost",
    user: "postgres",
    password: "",
    database: "4k",
    port: 5432
});

db.connect((err) => {
    if (err) {
        console.error("Database connection failed: " + err);
        return;
    }
    console.log(chalk.yellow("Database successfully connected"));
});

export default db;
