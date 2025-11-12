// utils.js
const neo4j = require('neo4j-driver');

const uri = 'bolt://localhost:7687';
const user = 'neo4j';
const password = 'TelePhone';
const database = 'telephonedata';

const driver = neo4j.driver(uri, neo4j.auth.basic(user, password));

async function closeConnection() {
    await driver.close();
}

async function createSession() {
    return driver.session({ database });
}

module.exports = {
    createSession,
    closeConnection
};
