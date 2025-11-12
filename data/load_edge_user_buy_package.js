// load_edge_user_buy_package.js
const fs = require('fs');
const csv = require('fast-csv');
const { createSession, closeConnection } = require('./utils');

async function loadUserBuyPackage() {
    const session = await createSession();
    const batchSize = 1000;
    const maxRecords = 300000;
    let batch = [];
    let totalInserted = 0;
    let failed = 0;
    let recordCount = 0;

    const stream = fs.createReadStream('telecom-graph/edge_user_buy_package.txt')
        .pipe(csv.parse({ headers: false }));

    for await (const row of stream) {
        if (recordCount >= maxRecords) {
            console.log(`Reached ${maxRecords} records, stopping ingestion.`);
            break;
        }
        const [user_id, package_id] = row;
        batch.push({ user_id, package_id });
        recordCount++;

        if (batch.length >= batchSize) {
            try {
                await insertBatch(session, batch);
                totalInserted += batch.length;
            } catch (error) {
                console.error('Batch insert failed:', error);
                failed += batch.length;
            }
            batch = [];
        }
    }

    if (batch.length > 0) {
        try {
            await insertBatch(session, batch);
            totalInserted += batch.length;
        } catch (error) {
            console.error('Final batch insert failed:', error);
            failed += batch.length;
        }
    }

    console.log(`User -> Buy -> Package edges load complete. Total inserted: ${totalInserted}. Failed: ${failed}`);
    await session.close();
    await closeConnection();
}

async function insertBatch(session, batch) {
    const tx = session.beginTransaction();
    try {
        for (const record of batch) {
            await tx.run(
                `MATCH (u:User {user_id: $user_id}), (p:Package {package_id: $package_id})
                 CREATE (u)-[:BUY]->(p)`,
                record
            );
        }
        await tx.commit();
    } catch (error) {
        await tx.rollback();
        throw error;
    }
}

loadUserBuyPackage().catch(console.error);
