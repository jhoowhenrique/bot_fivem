const mysql = require('mysql2/promise');
const axios = require('axios');
require('dotenv').config();

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

async function query(sql, params) {
    const [rows] = await pool.execute(sql, params);
    return rows;
}

async function sendBridgeCommand(command, passport, extraData = {}) {
    try {
        const response = await axios.post(process.env.BRIDGE_URL, {
            token: process.env.BRIDGE_TOKEN,
            command,
            passport,
            ...extraData
        });
        return response.data;
    } catch (error) {
        console.error('Bridge error:', error.message);
        return { success: false, message: 'Falha na comunicação com o servidor FiveM' };
    }
}

module.exports = { query, sendBridgeCommand };
