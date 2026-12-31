import {IAuthRepository, IAuthStrategy, SESSION_ID} from "../../../interfaces/auth";
import { v4 as uuidv4 } from 'uuid';
import axios from "axios";
import {USER} from "../../../interfaces/auth";

class GithubOAuthStrategy implements IAuthStrategy {
    clientId: string;
    clientSecret: string;
    redirectUri: string;
    scopes: string;
    authRepository: IAuthRepository;

    constructor(clientId: string, clientSecret: string, redirectUri: string, scopes: string[], authRepository: IAuthRepository) {
        this.clientId = clientId;
        this.clientSecret = clientSecret;
        this.redirectUri = redirectUri;
        this.scopes = scopes.join(",");
        this.authRepository = authRepository;
    }

    getState(): string {
        const id = uuidv4();
        return JSON.stringify({"id": id})
    }

    getAuthenticationUrl(): string {
        const state = this.getState();
        return `https://github.com/login/oauth/authorize?state=${encodeURIComponent(state)}&client_id=${encodeURIComponent(this.clientId)}&redirect_uri=${encodeURIComponent(this.redirectUri)}&scope=${encodeURIComponent(this.scopes)}`;
    }

    async getUserInfoFromToken(token: string): Promise<Partial<USER>> {
        const url = 'https://api.github.com/user';
        const headers = {
            'X-GitHub-Api-Version': '2022-11-28',
            'Accept': 'application/vnd.github+json',
            'Authorization': `Bearer ${token}`
        }
        const response = await axios.get(url, { headers: headers });
        if (!response.data || !response.data.id) {
            throw new Error("Failed to retrieve user info from GitHub");
        }
        const user = response.data;
        return {
            id: user.id.toString(),
            email: user.email,
            handle: user.login,
            name: user.name || user.login,
            platform: "github",
        }
    }

    async exchangeCodeForToken(code: string): Promise<SESSION_ID> {
        const url = "https://github.com/login/oauth/access_token";
        const params = new URLSearchParams({
            client_id: this.clientId,
            client_secret: this.clientSecret,
            code: code,
            redirect_uri: this.redirectUri
        });
        const headers = {
            'Accept': 'application/json'
        }
        const response = await axios.post(url, params, { headers: headers });
        const accessToken = response.data?.access_token;
        if (!accessToken) {
            throw new Error("Failed to retrieve access token from GitHub");
        }
        console.log(`Access token received: ${accessToken}`);
        const userInfo = await this.getUserInfoFromToken(accessToken);
        console.log(`User info retrieved from GitHub: ${JSON.stringify(userInfo)}`);
        const session = await this.authRepository.createSession(userInfo, {access_token: accessToken, refresh_token: "", provider: "github", scopes: response.data.scopes, type: "Bearer"});
        console.log(`Exchanging code for token: ${JSON.stringify(session)}`);
        return session.id;
    }
}

export default GithubOAuthStrategy;