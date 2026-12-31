import {Client} from "pg";
import {SecretsManagerClient, GetSecretValueCommand} from "@aws-sdk/client-secrets-manager";

class ForkliftDB {
    constructor(host, port, username, password, database) {
        this.client = new Client({
            host: host,
            port: port,
            user: username,
            password: password,
            database: database,
            ssl: {
                rejectUnauthorized: false
            }
        });
    }

    async connect() {
        try {
            await this.client.connect();
            console.log("Database connection established.");
        } catch (error) {
            console.log('Error occurred while connecting to db:', error);
            throw error;
        }
    }

    async executeTransaction(callback) {
        try {
            await this.client.query('BEGIN');
            await callback(this.client);
            await this.client.query('COMMIT');
        } catch (error) {
            await this.client.query('ROLLBACK');
            console.log(`Error: ${error}`);
            throw error;
        }
    }

    async close() {
        await this.client.end();
    }
}

async function onSuccess(db, context) {
    const updateDatabase = async (client) => {
        await client.query(
            "UPDATE deployments SET status='COMPLETED' WHERE deployment_id = $1",
            [context.deployment_id]
        );
        await client.query(
            "INSERT INTO versions (version_id, s3_path, branch_id, deployment_id, deleted) VALUES ($1, $2, $3, $4, $5)",
            [context.version_id, context.s3_path, context.branch_id, context.deployment_id, false]
        );
        await client.query(
            "INSERT INTO domains (version_id, domain) VALUES ($1, $2)",
            [context.version_id, context.domain]
        );
    };
    await db.executeTransaction(updateDatabase);
}

async function onFailure(db, context) {
    const updateDatabase = async (client) => {
        await client.query(
            "UPDATE deployments SET status='FAILED' WHERE deployment_id = $1",
            [context.deployment_id]
        );
    };
    await db.executeTransaction(updateDatabase);
}

async function getSecretConfiguration() {
    const secretsManager = new SecretsManagerClient();
    try {
        const response = await secretsManager.send(
            new GetSecretValueCommand({
                SecretId: process.env.DB_SECRETS_KEY
            })
        );
        return JSON.parse(response.SecretString);
    } catch (error) {
        console.error('Error retrieving secret:', error);
        throw error;
    }
}

export const handler = async (event, context) => {
    let db;
    console.log("Event", event);
    try {
        const conf = await getSecretConfiguration();
        db = new ForkliftDB(
            conf.host,
            conf.port,
            conf.username,
            conf.password,
            process.env.DATABASE
        );

        await db.connect();

        console.log("Received event:", JSON.stringify(event, null, 2));

        const body = event.body;
        let message;

        if (body) {
            const data = JSON.parse(body);
            message = data.message || 'No message found';
        } else {
            message = 'No body found';
            return {
                statusCode: 400,
                body: JSON.stringify({ error: 'No body found' })
            };
        }

        if (message.build && message.build.toLowerCase() === "success") {
            await onSuccess(db, message);
        } else {
            await onFailure(db, message);
        }

        return {
            statusCode: 200,
            body: JSON.stringify({ message: 'Success' })
        };

    } catch (error) {
        console.log(`Something went wrong move message to DLQ: ${error}`);
        if (db && message) {
            try {
                await onFailure(db, message);
            } catch (failureError) {
                console.error('Error in failure handler:', failureError);
            }
        }

        return {
            statusCode: 500,
            body: JSON.stringify({ error: 'Internal server error' })
        };
    } finally {
        if (db) {
            await db.close();
        }
    }
};