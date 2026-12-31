import {IAuthRepository, SESSION, TOKEN, USER} from "../../interfaces/auth";
import MultiDatabaseService from "../init.db";
import {PoolClient} from "pg";

export class AuthRepository implements IAuthRepository {

    static instance: AuthRepository;
    private database: MultiDatabaseService;

    private constructor() {
       this.database = MultiDatabaseService.getInstance();
    }

    public static getInstance(): AuthRepository {
        if (AuthRepository.instance) {
            return this.instance;
        }
        AuthRepository.instance = new AuthRepository();
        return AuthRepository.instance;
    }

    private getResultsFromQuery<T>(queryResult: any): (T[] | null) {
        if (queryResult && queryResult.rows) {
            return queryResult.rows as T[];
        }
        return null;
    }

    private getOneResultFromQuery<T>(queryResult: any): (T | null) {
        if (Array.isArray(queryResult)) {
            return queryResult[0];
        } else if (queryResult && queryResult.rows && queryResult.rows.length > 0) {
            return queryResult.rows[0] as T;
        }
        return null;
    }

    async createSession(user: Partial<USER>, token: Partial<TOKEN>): Promise<SESSION> {
        const callback = async (client: PoolClient) => {
            let isNewUser = true;
            let sessionUser: USER | null = null;
            let sessionToken: TOKEN | null = null;

            const userResult = await client.query("SELECT * FROM users WHERE email = $1 and handle = $2", [user.email, user.handle]);

            if (userResult !== null) {
                sessionUser = this.getOneResultFromQuery<USER>(userResult);
                if (sessionUser) {
                    isNewUser = false;
                }

                if(isNewUser) {
                    const newUserResult = await client.query("INSERT INTO users (handle, email, name, platform) VALUES ($1, $2, $3, $4) RETURNING *", [user.handle, user.email, user.name, user.platform]);
                    if (newUserResult !== null) {
                        sessionUser = this.getOneResultFromQuery<USER>(newUserResult);
                    }
                }
            }

            const tokenResult = await client.query("INSERT INTO tokens (user_id, access_token, refresh_token, created_at, provider, scopes, deleted, type) VALUES ($1, $2, $3, NOW(), $4, $5, $6, $7) RETURNING *", [sessionUser?.id, token.access_token, token.refresh_token, token.provider, token.scopes, false, token.type])
            if (tokenResult !== null) {
                sessionToken = this.getOneResultFromQuery<TOKEN>(tokenResult);
            }

            if (!sessionUser || !sessionToken) {
                throw new Error("Failed to create session: User or Token not found");
            }

            const sessionResult = await client.query("INSERT INTO sessions (user_id, token_id, expires_at, metadata) VALUES ($1, $2, NOW() + INTERVAL '1 month', $3) RETURNING *", [sessionUser.id, sessionToken.id, null]);
            if (sessionResult !== null) {
                const session = this.getOneResultFromQuery<SESSION>(sessionResult);
                if (!session) {
                    throw new Error("Failed to create session: Error in session creation");
                }
                return session;
            }

            throw new Error("Failed to create session: Error in session creation");
        }

        return await this.database.executeTransaction<SESSION>("auth", callback);
    }

    async getSessionById(id: string): Promise<SESSION | null> {
        const result = await this.database.query<SESSION>("auth", "SELECT * FROM sessions WHERE id = $1", [id]);
        if (result && result.length > 0) {
            return result[0];
        }
        return null;
    }

    async deleteSession(id: string): Promise<void> {
        const result = await this.database.query("auth", "DELETE FROM sessions WHERE id = $1", [id]);
        if (result && result.length > 0) {
            return;
        }
        throw new Error('Failed to delete session');
    }

    async touchSession(sessionId: string): Promise<SESSION | null> {
        const result = await this.database.query("auth", "UPDATE sessions SET expires_at = NOW() + INTERVAL '1 month' WHERE id = $1 RETURNING *", [sessionId]);
        if (result) {
            return this.getOneResultFromQuery<SESSION>(result);
        }
        throw new Error('Failed to get session');
    }

    async deleteToken(id: string): Promise<void> {
        const result = await this.database.query("auth", "DELETE FROM tokens WHERE id = $1", [id]);
        if (result && result.length > 0) {
            return;
        }
        throw new Error('Failed to delete token');
    }

    async deleteUser(id: string): Promise<void> {
        const result = await this.database.query("auth", "DELETE FROM users WHERE id = $1", [id]);
        if (result && result.length > 0) {
            return;
        }
        throw new Error('Failed to delete user');
    }

    async getUserById(id: string): Promise<USER | null> {
        const result = await this.database.query<USER>("auth", "SELECT * FROM users WHERE id = $1", [id]);
        return this.getOneResultFromQuery<USER>(result);
    }

    async updateSessionCSRF(sessionId: string, csrfToken: string): Promise<SESSION | null> {
        const result = await this.database.query<SESSION>("auth", "UPDATE sessions SET csrf_token = $1 WHERE id = $2 RETURNING *", [csrfToken, sessionId]);
        return this.getOneResultFromQuery<SESSION>(result);
    }

    async getTokenById(id: string): Promise<TOKEN | null> {
        const result = await this.database.query<TOKEN>("auth", "SELECT * FROM tokens WHERE id = $1", [id]);
        return this.getOneResultFromQuery<TOKEN>(result);
    }

}