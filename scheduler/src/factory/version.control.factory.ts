import {IVersionControlService} from "../interfaces/version.control";
import {AuthRepository} from "../repositories/auth/auth.repo";
import DeploymentRepository from "../repositories/deployments/deployment.repo";
const GitHubService = require("../services/deployments/github.service.ts").default;

class VersionControlFactory {
    public static getVersionControlService(type: string): IVersionControlService {
        switch (type) {
            case "github":
                return new GitHubService(AuthRepository.getInstance(), DeploymentRepository.getInstance());
            default:
                throw new Error(`Unsupported Version Control Service Type: ${type}`);
        }
    }
}

export default VersionControlFactory;