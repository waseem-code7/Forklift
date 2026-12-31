import MultiDatabaseService from "../init.db";
import {PoolClient} from "pg";
import {BRANCH, DEPLOYMENT, DOMAIN, REPOSITORY, VERSION} from "../../interfaces/deployments";

export class DeploymentRepository {

    private static instance: DeploymentRepository;
    private database: MultiDatabaseService;

    private constructor() {
        this.database = MultiDatabaseService.getInstance();
    }

    public static getInstance() {
        if(this.instance) {
            return this.instance;
        }
        return new DeploymentRepository();
    }

    private getOneResultFromQuery<T>(queryResult: any): (T | null) {
        if (Array.isArray(queryResult)) {
            return queryResult[0];
        } else if (queryResult && queryResult.rows && queryResult.rows.length > 0) {
            return queryResult.rows[0] as T;
        }
        return null;
    }

    async getVersion(domain: string): Promise<VERSION | null> {
        return this.database.executeTransaction("deployments", async (client: PoolClient) => {
            const domainResult = await client.query("SELECT * FROM domains WHERE domain = $1", [domain]);
            const domainObject = this.getOneResultFromQuery<DOMAIN>(domainResult);
            if (domainObject == null) {
                return null;
            }
            const versionId = domainObject.version_id;
            const versionResult = await client.query("SELECT * FROM versions WHERE version_id = $1", [versionId]);
            return this.getOneResultFromQuery<VERSION>(versionResult);
        })
    }

    async createRepository(repository: REPOSITORY, sha_commit_id: string) {
        return this.database.executeTransaction("deployments", async (client: PoolClient) => {
            const forkliftRepoQueryResult = await client.query("INSERT INTO repositories (user_id, is_private, repo_name, default_branch) VALUES ($1, $2, $3, $4) RETURNING *", [repository.user_id, repository.is_private, repository.repo_name, repository.default_branch]);
            const forkliftRepo = this.getOneResultFromQuery<REPOSITORY>(forkliftRepoQueryResult);
            if (forkliftRepo == null) {
                throw new Error("Error creating forklift repo");
            }
            const forkliftBranchQueryResult = await client.query("INSERT INTO branches (branch_name, repo_id, auto_deploy) VALUES ($1, $2, $3) RETURNING *", [forkliftRepo.default_branch, forkliftRepo.repo_id, false]);
            const forkliftBranch = this.getOneResultFromQuery<BRANCH>(forkliftBranchQueryResult);
            if (forkliftBranch == null) {
                throw new Error("Error creating branch for forklift repository");
            }
            const forkliftDeploymentQueryResult = await client.query("INSERT INTO deployments (status, commit_id, branch_id ) VALUES ($1, $2, $3) RETURNING *", ["QUEUED", sha_commit_id, forkliftBranch.branch_id]);
            const forkliftDeployment = this.getOneResultFromQuery<DEPLOYMENT>(forkliftDeploymentQueryResult);
            if (forkliftDeployment == null) {
                throw new Error("Error creating deployment for branch");
            }
            return {
                repository: forkliftRepo,
                branch: forkliftBranch,
                deployment: forkliftDeployment
            }
        })
    }

    async createBranch(forkliftRepo: REPOSITORY, branch: string, sha_commit_id: string) {
        return this.database.executeTransaction("deployments", async (client: PoolClient) => {
            const forkliftBranchQueryResult = await client.query("INSERT INTO branches (branch_name, repo_id, auto_deploy) VALUES ($1, $2, $3) RETURNING *", [branch, forkliftRepo.repo_id, false]);
            const forkliftBranch = this.getOneResultFromQuery<BRANCH>(forkliftBranchQueryResult);
            if (forkliftBranch == null) {
                throw new Error("Error creating branch for forklift repository");
            }
            const forkliftDeploymentQueryResult = await client.query("INSERT INTO deployments (status, commit_id, branch_id ) VALUES ($1, $2, $3) RETURNING *", ["QUEUED", sha_commit_id, forkliftBranch.branch_id]);
            const forkliftDeployment = this.getOneResultFromQuery<DEPLOYMENT>(forkliftDeploymentQueryResult);
            if (forkliftDeployment == null) {
                throw new Error("Error creating deployment for branch");
            }
            return {
                repository: forkliftRepo,
                branch: forkliftBranch,
                deployment: forkliftDeployment
            }
        })
    }

    async createDeployment(forkliftRepoBranch: REPOSITORY & BRANCH, sha_commit_id: string) {
        return this.database.executeTransaction("deployments", async (client: PoolClient) => {
            const forkliftDeploymentQueryResult = await client.query("INSERT INTO deployments (status, commit_id, branch_id ) VALUES ($1, $2, $3) RETURNING *", ["QUEUED", sha_commit_id, forkliftRepoBranch.branch_id]);
            const forkliftDeployment = this.getOneResultFromQuery<DEPLOYMENT>(forkliftDeploymentQueryResult);
            if (forkliftDeployment == null) {
                throw new Error("Error creating deployment for branch");
            }
            return {
                repository: {repo_name: forkliftRepoBranch.repo_name, repo_id: forkliftRepoBranch.repo_id},
                branch: {branch_name: forkliftRepoBranch.branch_name, branch_id: forkliftRepoBranch.branch_id, repo_id: forkliftRepoBranch.repo_id},
                deployment: forkliftDeployment
            }
        })
    }

    async getRepositoryByRepoId(repo_id: string): Promise<REPOSITORY | null> {
        const forkliftRepoQueryResult = await this.database.query( "deployments","SELECT * FROM repositories WHERE repo_id = $1", [repo_id]);
        return this.getOneResultFromQuery<REPOSITORY>(forkliftRepoQueryResult)
    }

    async getDeploymentByDeploymentId(deployment_id: string): Promise<REPOSITORY | null> {
        const forkliftRepoQueryResult = await this.database.query( "deployments","SELECT * FROM deployments WHERE repo_id = $1", [deployment_id]);
        return this.getOneResultFromQuery<REPOSITORY>(forkliftRepoQueryResult)
    }

    async getRepoAndBranchInfo(branch_id: string): Promise<REPOSITORY & BRANCH | null> {
        const forkliftRepoQueryResult = await this.database.query( "deployments","SELECT * FROM branches b INNER JOIN repositories r ON b.repo_id = r.repo_id WHERE b.branch_id = $2", [branch_id]);
        return this.getOneResultFromQuery<REPOSITORY & BRANCH>(forkliftRepoQueryResult)
    }
}

export default DeploymentRepository;