export interface HOOK_CREATE_RESPONSE {}

export interface GITHUB_HOOK_CREATE_RESPONSE extends HOOK_CREATE_RESPONSE {
    type: string;
    id: string;
    name: string;
    active: boolean;
    config: {
        url: string;
        content_type: string;
        insecure_ssl: string;
    }
}

export type GITHUB_REPO_INFO_RESPONSE = {
    name: string;
    private: boolean;
    default_branch: string;
}

export type GITHUB_COMMIT_INFO_RESPONSE = {
    sha: string;
}

export type CSRF_TOKEN_RESPONSE = {
    csrfToken: string;
}