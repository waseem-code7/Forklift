import { Request, Response } from 'express';
import VersionControlFactory from "../../factory/version.control.factory";
import versionControlFactory from "../../factory/version.control.factory";

const createWebhook = (request: Request<unknown, any, {repository: string}>, response: Response) => {
    const session = request.session;
    const tokenId = session.token_id;
    const body = request.body;
    const platform = request.user.platform;
    if (!tokenId) {
        return response.status(400).json({error: "Token ID is required"});
    }
    const versionControlService = versionControlFactory.getVersionControlService(platform);
    versionControlService.createHook(tokenId, request.user, body.repository).then((result) => {
        return response.status(200).json({"success": true});
    }).catch((err) => {
        console.error("Error creating webhook:", err);
        return response.status(500).json({error: "Failed to create webhook"});
    })
}

module.exports = {
    createWebhook: createWebhook
}