const GITHUB_CONFIG = {
    clientId: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
    redirectUri: process.env.GITHUB_REDIRECT_URI || process.env.GITHUB_REDIRECT_URI,
    scopes: ['user:email', 'read:user', "repo", "admin:repo_hook"]
}

const getAuthConfig = (type: string): Record<string, any> => {
    if (type === 'github') {
        return GITHUB_CONFIG;
    }
    throw new Error(`Unsupported OAuth type: ${type}`);
};

export default {
    getAuthConfig
};