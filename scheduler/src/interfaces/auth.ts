import {PoolClient} from "pg";

export type SESSION_ID = string; // Type alias for session ID

export type USER = {
    id: string;
    handle: string;
    email: string;
    name: string;
    createdAt: Date;
    updatedAt: Date;
    platform: string;
}

export type TOKEN = {
    id: string;
    user_id: string;
    access_token: string;
    refresh_token?: string;
    created_at: Date;
    provider: string;
    scopes?: any;
    deleted: boolean;
    type: string;
};

export type SESSION = {
    id: string;
    user_id: string;
    token_id: string;
    expires_at: Date;
    metadata?: any;
    csrf_token?: string; // Optional CSRF token for session security
}

export type TRANSACTION_CALLBACK<T> = (client: PoolClient) => Promise<T>;


export interface IAuthStrategy {
    clientId: string; // The client ID for the OAuth application
    clientSecret: string; // The client secret for the OAuth application
    redirectUri: string; // The URI to redirect to after authentication
    scopes?: string; // Optional scopes for the OAuth request
    getState(): string; // Generate a state parameter for CSRF protection
    getAuthenticationUrl(): string; // Return the OAuth URL to authenticate the user
    exchangeCodeForToken(code: string): Promise<SESSION_ID>; // Exchange the code for an access token
}

export interface ISessionService {
    validateSession(sessionId: SESSION_ID, config?: Record<string, any>): Promise<{isValidSession: boolean, session: SESSION | null}>; // Validate a session by its ID
    touchSession(session: SESSION): Promise<void>; // Update the session's expiration time
    deleteSession(sessionId: SESSION_ID): Promise<void>;
    getCSRFToken(sessionId: SESSION_ID): Promise<string>; // Retrieve the CSRF token for a session
    validateCSRFToken(session: SESSION, csrfToken: string): boolean; // Validate the CSRF token for a session
}

export interface IAuthRepository {
    getUserById(id: string): Promise<USER | null>; // Retrieve a user by their ID
    getSessionById(id: string): Promise<SESSION | null>; // Retrieve a session by its ID
    deleteUser(id: string): Promise<void>; // Delete a user by their ID
    deleteToken(id: string): Promise<void>; // Delete a token by its ID
    deleteSession(id: string): Promise<void>; // Delete a session by its ID
    createSession(user: Partial<USER>, token: Partial<TOKEN>): Promise<SESSION>; // Create a new session
    touchSession(sessionId: SESSION_ID): Promise<SESSION | null>; // Update the session's expiration time
    updateSessionCSRF(sessionId: SESSION_ID, csrfToken: string): Promise<SESSION | null>; // Update the CSRF token for a session
    getTokenById(id: string): Promise<TOKEN | null>; // Retrieve a token by its ID
}