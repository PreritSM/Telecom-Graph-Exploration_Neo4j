// data/list_indexes.js
const { createSession, closeConnection } = require('./utils');

async function listIndexes() {
    const session = await createSession();

    try {
        console.log('Fetching all indexes...');

        const result = await session.run(`SHOW INDEXES`);

        console.log(`\nExisting Indexes:`);
        result.records.forEach(record => {
            const name = record.get('name') || 'Unnamed Index';
            const entityType = record.get('entityType') || 'Unknown Entity';
            const labelsOrTypes = record.get('labelsOrTypes') || [];
            const properties = record.get('properties') || [];

            console.log(`- ${name}: (${entityType}) ${labelsOrTypes.join(',')} [${properties.join(',')}]`);
        });

    } catch (error) {
        console.error('Error listing indexes:', error);
    } finally {
        await session.close();
        await closeConnection();
    }
}

listIndexes().catch(console.error);
