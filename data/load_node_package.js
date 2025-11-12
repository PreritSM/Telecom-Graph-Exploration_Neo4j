// load_node_package.js
const fs = require('fs');
const csv = require('fast-csv');
const { createSession, closeConnection } = require('./utils');

async function loadPackages() {
    const session = await createSession();
    const batchSize = 1000;
    let batch = [];
    let totalInserted = 0;
    let failed = 0;

    const stream = fs.createReadStream('telecom-graph/node_package.txt')
        .pipe(csv.parse({ headers: false }));

    for await (const row of stream) {
        const [package_id, attr1, attr2] = row;
        batch.push({ package_id, attr1, attr2 });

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

    console.log(`Packages load complete. Total inserted: ${totalInserted}. Failed: ${failed}`);
    await session.close();
    await closeConnection();
}

async function insertBatch(session, batch) {
    const tx = session.beginTransaction();
    try {
        for (const record of batch) {
            await tx.run(
                `CREATE (:Package {package_id: $package_id, attr1: toFloat($attr1), attr2: toFloat($attr2)})`,
                record
            );
        }
        await tx.commit();
    } catch (error) {
        await tx.rollback();
        throw error;
    }
}

loadPackages().catch(console.error);
