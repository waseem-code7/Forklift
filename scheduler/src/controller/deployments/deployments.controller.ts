import {NextFunction, Request, Response} from 'express';
import VersionControlFactory from "../../factory/version.control.factory";
import SQSService from "../../services/queue/sqs.service";
import {QUEUES} from "../../config/queue/aws.sqs";
import {REQUEST_TYPES} from "../../interfaces/deployments";

const addRepository = async (req: Request<unknown, any, {name: string, domain: string}>, res: Response) => {
    try {
        const body = req.body;
        const platform = req.user.platform;
        const versionControlService = VersionControlFactory.getVersionControlService(platform);
        const result = await versionControlService.createRepositoryInForklift(body.name, req.session.token_id, req.user);
        const message = versionControlService.getQueueMessageBody(result, req.user.id, req.session.token_id, body.domain);
        await new SQSService().pushToQueue(QUEUES.DEPLOYMENT_JOB_QUEUE, message, REQUEST_TYPES.CREATE_REPO)
        return res.status(200).json(result);
    }
    catch (err: any) {
        res.status(500).json({"message": err.message || "Something went wrong."});
    }
}

const addBranch = async (req: Request<unknown, any, {name: string, domain: string, repo_id: string}>, res: Response) => {
    try {
        const body = req.body;
        const platform = req.user.platform;
        const versionControlService = VersionControlFactory.getVersionControlService(platform);
        const result = await versionControlService.createBranchInForklift(body.repo_id, body.name, req.session.token_id, req.user);
        const message = versionControlService.getQueueMessageBody(result, req.user.id, req.session.token_id, body.domain);
        await new SQSService().pushToQueue(QUEUES.DEPLOYMENT_JOB_QUEUE, message, REQUEST_TYPES.CREATE_BRANCH);
        return res.status(200).json(result);
    }
    catch (err: any) {
        res.status(500).json({"message": err.message || "Something went wrong."});
    }
}

const updateDeployment = async (req: Request<unknown, any, {branch_id: string}>, res: Response) => {
    const body = req.body;
    const platform = req.user.platform;
    const versionControlService = VersionControlFactory.getVersionControlService(platform);
}

module.exports = {
    addRepository: addRepository,
    addBranch: addBranch
}