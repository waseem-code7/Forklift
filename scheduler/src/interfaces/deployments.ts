export type VERSION = {
    version_id?: string;
    branch_id: string;
    s3_path: string;
    created_at?: Date;
}

export type DOMAIN = {
    domain: string;
    version_id: string;
}

export type REPOSITORY = {
    repo_id?: string;
    user_id: string;
    repo_name: string;
    is_private: boolean;
    created_at?: Date;
    default_branch: string;
}

export type BRANCH = {
    branch_id?: string;
    repo_id: string;
    branch_name: string;
    auto_deploy: boolean;
    created_at?: Date;
    updated_at?: Date
}

export type DEPLOYMENT = {
    deployment_id?: string;
    branch_id: string;
    status: string;
    commit_id: string;
    created_at?: Date;
}

export enum REQUEST_TYPES {
    CREATE_REPO = 'CREATE_REPO',
    CREATE_BRANCH ='CREATE_BRANCH',
    UPDATE_DEPLOYMENT = 'UPDATE_DEPLOYMENT',
}