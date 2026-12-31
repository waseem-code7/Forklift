import { Request, Response } from 'express';
import {CSRF_TOKEN_RESPONSE} from "../../../interfaces/response";

const getCSRFToken = async (req: Request, res: Response<CSRF_TOKEN_RESPONSE>) => {
    const session = req.session;
    if (session && session.csrf_token) {
        return res.status(200).json({ csrfToken: session.csrf_token });
    }
    const csrf = await req.sessionManager.getCSRFToken(req.cookies.sessionId);
    return res.status(200).json({ csrfToken: csrf });
}

module.exports = {
    getCSRFToken: getCSRFToken
};