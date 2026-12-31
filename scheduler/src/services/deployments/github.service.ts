import axios from "axios";
import {v4 as uuidv4} from "uuid";
import {AuthRepository} from "../../repositories/auth/auth.repo";
import {GITHUB_COMMIT_INFO_RESPONSE, GITHUB_HOOK_CREATE_RESPONSE, GITHUB_REPO_INFO_RESPONSE} from "../../interfaces/response";
import {GITHUB_HOOK_CREATE_REQUEST} from "../../interfaces/requests";
import {DEPLOYMENT_RESULT, IVersionControlService, MESSAGE_BODY} from "../../interfaces/version.control";
import {TOKEN, USER} from "../../interfaces/auth";

import {DeploymentRepository} from "../../repositories/deployments/deployment.repo";

import * as console from "node:console";
import {S3_BUCKET} from "../../config/queue/aws.sqs";

class GithubService implements IVersionControlService {
    private authRepository: AuthRepository;
    private deploymentRepository: DeploymentRepository;

    constructor(authRepository: AuthRepository, deploymentRepository: DeploymentRepository) {
        this.authRepository = authRepository;
        this.deploymentRepository = deploymentRepository;
    }

    async createHook(tokenId: string, user: USER, repo: string): Promise<GITHUB_HOOK_CREATE_RESPONSE> {
        try {
            const info = await this.authRepository.getTokenById(tokenId);

            const data: GITHUB_HOOK_CREATE_REQUEST = {
                name: 'web',
                active: true,
                events: ['push'],
                config: {
                    url: 'https://your-webhook-url.com',
                    content_type: 'json',
                    insecure_ssl: "0"
                }
            };

            let config = {
                method: 'post',
                maxBodyLength: Infinity,
                url: `https://api.github.com/repos/${user?.handle}/${repo}/hooks`,
                headers: {
                    'Accept': 'application/vnd.github+json',
                    'Authorization': `Bearer ${info?.access_token}`,
                    'X-GitHub-Api-Version': '2022-11-28',
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'Cookie': '_octo=GH1.1.613114973.1752424833; logged_in=no'
                },
                data: JSON.stringify(data)
            };

            const response = await axios.request(config)

            return response.data as GITHUB_HOOK_CREATE_RESPONSE;
        }
        catch (e) {
            console.error(e);
            throw new Error("Error while creating a github token");
        }
    }

    deleteHook(id: string): Promise<void> {
        return Promise.resolve(undefined);
    }

    getAllHooks(repository: string): Promise<GITHUB_HOOK_CREATE_RESPONSE[]> {
        return Promise.resolve([]);
    }

    private getGithubRepositoryInfo(repository: string, user: USER, token:TOKEN): Promise<GITHUB_REPO_INFO_RESPONSE> {

        const config = {
            method: 'get',
            url: `https://api.github.com/repos/${user.handle}/${repository}`,
            headers: {
                'Accept': 'application/vnd.github+json',
                'Authorization': `Bearer ${token.access_token}`,
                'X-GitHub-Api-Version': '2022-11-28',
                'Cookie': '_octo=GH1.1.613114973.1752424833; logged_in=no'
            }
        };

        return axios.request(config)
            .then((response) => {
                return response.data as GITHUB_REPO_INFO_RESPONSE;
            })
            .catch((error) => {
                throw new Error("Error while getting your github repository information");
            });
    }

    async getLastestCommitInfo(user: USER, repositoryName: string, token: TOKEN, ref: string) {
        let config = {
            method: 'get',
            maxBodyLength: Infinity,
            url: `https://api.github.com/repos/${user.handle}/${repositoryName}/commits/${ref}`,
            headers: {
                'Accept': 'application/vnd.github+json',
                'Authorization': `Bearer ${token.access_token}`,
                'X-GitHub-Api-Version': '2022-11-28',
                'Cookie': '_octo=GH1.1.613114973.1752424833; logged_in=no'
            }
        };

        return axios.request(config)
            .then((response) => {
                return response.data as GITHUB_COMMIT_INFO_RESPONSE
            })
            .catch((error) => {
                throw new Error("Error while getting your github repository commit information");
            });
    }

    async createRepositoryInForklift(repository_name: string, token_id: string, user: USER) {
        const token = await this.authRepository.getTokenById(token_id);
        if (!token) {
            throw new Error("Invalid token");
        }
        const repositoryInfo = await this.getGithubRepositoryInfo(repository_name, user, token);
        const commitInfo = await this.getLastestCommitInfo(user, repository_name, token, repositoryInfo.default_branch);
        return await this.deploymentRepository.createRepository({
            repo_name: repositoryInfo.name,
            default_branch: repositoryInfo.default_branch,
            is_private: repositoryInfo.private,
            user_id: user.id
        }, commitInfo.sha);
    }

    async createBranchInForklift(repo_id: string, branch_name: string, token_id: string, user: USER) {
        const token = await this.authRepository.getTokenById(token_id);
        if (!token) {
            throw new Error("Invalid token");
        }
        const repository = await this.deploymentRepository.getRepositoryByRepoId(repo_id);
        if (!repository) {
            throw new Error("Repository not found");
        }
        const repo_name = repository.repo_name;
        const commit_info = await this.getLastestCommitInfo(user, repo_name, token, branch_name);
        return this.deploymentRepository.createBranch(repository, branch_name, commit_info.sha)
    }

    async updateDeployment(repo_id: string, branch_id: string, token_id: string, user: USER) {
        const token = await this.authRepository.getTokenById(token_id);
        if (!token) {
            throw new Error("Invalid token");
        }
        const repoBranchInfo = await this.deploymentRepository.getRepoAndBranchInfo(branch_id)
        if (!repoBranchInfo) {
            throw new Error("Repository not found");
        }
        const repo_name = repoBranchInfo.repo_name;
        const commit_info = await this.getLastestCommitInfo(user, repo_name, token, repoBranchInfo.branch_name);
        return this.deploymentRepository.createDeployment(repoBranchInfo, commit_info.sha)
    }

    getQueueMessageBody(result: DEPLOYMENT_RESULT, user_id: string, token_id: string, domain: string): MESSAGE_BODY {
        return {
            repository: result.repository,
            deployment: result.deployment,
            branch: result.branch,
            meta: {
                user_id: user_id,
                token_id: token_id,
                version_id: uuidv4(),
                s3_bucket: S3_BUCKET,
                domain: domain
            }
        }
    }
}

export default GithubService;