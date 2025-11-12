// data/create_indexes.js
const { createSession, closeConnection } = require('./utils');

async function createIndexes() {
    const session = await createSession();
    let success = 0;
    let failed = 0;

    const indexQueries = [
        `CREATE INDEX user_id_index FOR (u:User) ON (u.user_id)`,
        `CREATE INDEX app_id_index FOR (a:App) ON (a.app_id)`,
        `CREATE INDEX cell_id_index FOR (c:Cell) ON (c.cell_id)`,
        `CREATE INDEX package_id_index FOR (p:Package) ON (p.package_id)`
    ];

    const tx = session.beginTransaction();
    try {
        for (const query of indexQueries) {
            try {
                await tx.run(query);
                console.log(`Successfully created: ${query}`);
                success++;
            } catch (error) {
                console.error(`Failed to create index: ${query}`, error);
                failed++;
            }
        }
        await tx.commit();
        console.log(`Indexes creation complete. Success: ${success}, Failed: ${failed}`);
    } catch (error) {
        console.error('Transaction failed:', error);
        await tx.rollback();
    } finally {
        await session.close();
        await closeConnection();
    }
}

createIndexes().catch(console.error);
