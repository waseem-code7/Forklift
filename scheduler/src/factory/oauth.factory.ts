import {IAuthStrategy} from "../interfaces/auth";
import oauthConfig from "../config/auth/oauth.config";
import {AuthRepository} from "../repositories/auth/auth.repo";
const GitHubOAuthService = require("../services/auth/oauth/oauth.service.github").default;

/**
 * AuthFactoryRegistry is a singleton class that provides a registry for OAuth strategies.
 * It allows for the creation and retrieval of OAuth strategy instances based on the type.
 * This is useful for managing different OAuth providers in a consistent manner.
 */

class AuthFactoryService {
    private static readonly instance: Map<string, IAuthStrategy> = new Map();

    static getInstance(type: string): IAuthStrategy {
        if (this.instance.has(type)) {
            return this.instance.get(type)!;
        }

        const config = oauthConfig.getAuthConfig(type);

        switch (type) {
            case "github": {
                const { clientId, clientSecret, redirectUri, scopes } = config;
                this.instance.set(type, new GitHubOAuthService(clientId, clientSecret, redirectUri, scopes, AuthRepository.getInstance()));
                break;
            }

            // Add more providers here if needed
            default:
                throw new Error(`Unsupported OAuth type: ${type}`);
        }

        return this.instance.get(type)!;
    }
}

export default AuthFactoryService;