import {NextFunction, Request, Response} from "express";
import AuthFactoryService from "../../../factory/oauth.factory";

const redirectToAuthProvider = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const {type} = req.params;

        if (!type) {
            res.status(400).json({error: "Missing type or code parameter"});
            return;
        }
        const oAuthService = AuthFactoryService.getInstance(type);
        const authUrl = oAuthService.getAuthenticationUrl();
        res.send(authUrl);

    } catch (error) {
        console.log(error);
        res.status(400).json({error: "Invalid OAuth"});
    }
}

const handleOAuthCallback = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const {type} = req.params;
        const {code} = req.query;

        if (!type || !code) {
            res.status(400).json({error: "Missing type or code parameter"});
            return;
        }

        const oAuthService = AuthFactoryService.getInstance(type);
        const sessionId = await oAuthService.exchangeCodeForToken(code as string);

        if (sessionId.length > 0) {
            res.cookie("sessionId", sessionId, { maxAge: 25 * 24 * 60 * 60 * 1000, path:"/", httpOnly: true, secure: true });
            res.status(200).json({message: "Authentication successful", sessionId});
        } else {
            res.status(400).json({error: "Authentication failed"});
        }
    } catch (error) {
        console.log(error);
        res.status(500).json({error: "Internal server error"});
    }
}

module.exports = {
    redirectToAuthProvider: redirectToAuthProvider,
    handleOAuthCallback: handleOAuthCallback
}