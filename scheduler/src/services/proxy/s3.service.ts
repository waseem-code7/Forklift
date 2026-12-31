import { S3 } from "@aws-sdk/client-s3";
import {DeploymentRepository} from "../../repositories/deployments/deployment.repo";

class S3Service {
    private client: S3;
    private deploymentRepository: DeploymentRepository;

    constructor() {
        this.client = new S3({});
        this.deploymentRepository = DeploymentRepository.getInstance();
    }

    async streamS3FileToResponse(key: string) {
        try {
            const result = await this.client.getObject({
                Bucket: "forklift-builds",
                Key: key,
            });
            return result.Body;
        } catch (err) {
            console.error(err);
            throw err;
        }
    }

    async getBuildFilesFromS3(domain: string, path: string): Promise<any> {
        const version = await this.deploymentRepository.getVersion(domain);
        if(version) {
            const s3Path = version.s3_path + path;
            return await this.streamS3FileToResponse(s3Path);
        }
    }
}

export default S3Service;