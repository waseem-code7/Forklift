import {HOOK_CREATE_RESPONSE} from "./response";
import {USER} from "./auth";
import {BRANCH, DEPLOYMENT, REPOSITORY} from "./deployments";

export type DEPLOYMENT_RESULT = {
    repository: REPOSITORY;
    branch: BRANCH;
    deployment: DEPLOYMENT
}

export type MESSAGE_BODY = {
    meta: {
        user_id: string;
        s3_bucket: string;
        token_id: string;
        version_id: string;
        domain: string;
    }
} & DEPLOYMENT_RESULT;
export interface IVersionControlService {
    createHook(tokenId: string, user: USER, repo: string): Promise<HOOK_CREATE_RESPONSE>;
    deleteHook(id: string): Promise<void>;
    getAllHooks(repository: string): Promise<HOOK_CREATE_RESPONSE[]>;
    createRepositoryInForklift(repository_name: string, token_id: string, user: USER): Promise<DEPLOYMENT_RESULT>;
    createBranchInForklift(repo_id: string, branch_name: string, token_id: string, user: USER): Promise<DEPLOYMENT_RESULT>;
    getQueueMessageBody(result: DEPLOYMENT_RESULT, user_id: string, token_id: string, domain: string): MESSAGE_BODY;
}