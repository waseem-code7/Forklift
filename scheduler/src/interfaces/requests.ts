import {ISessionService, SESSION, USER} from "./auth";

export interface ForkliftRequest {
    session: SESSION
    sessionManager: ISessionService
    user: USER
}

interface HOOK_CREATE_REQUEST {}

export interface GITHUB_HOOK_CREATE_REQUEST extends HOOK_CREATE_REQUEST {
    name: string;
    active: boolean;
    config: {
        url: string;
        content_type: string;
        insecure_ssl: string;
    };
    events: string[];
}

export type REPO_CREATE_REQUEST = {
    name: string;
    domain: string;
}

export type BRANCH_CREATE_REQUEST = {
    repo: string;
    branch: string;
    domain: string;
}

export type UPDATE_DEPLOYMENT_BRANCH = {
    repo: string;
    branch: string;
}