import {Request, Response, NextFunction} from "express";
import SessionManager from "../services/auth/sessions/auth.sessions";
import {AuthRepository} from "../repositories/auth/auth.repo";

class Authorization {
    public static RequiresLogin(req: Request, res: Response, next: NextFunction) {
        const sessionId = req.cookies.sessionId;
        if (!sessionId) {
            return res.status(401).json({error: "Unauthorized: No session ID provided"});
        }
        const sessionManager = new SessionManager();
        const timezoneOffset = req.headers.timezoneOffset || "+0530";

        sessionManager.validateSession(sessionId, {timezoneOffset})
            .then(({isValidSession, session}) => {
                if (!isValidSession || !session) {
                    throw new Error("Unauthorized: Invalid session");
                }
                req.session = session; // Attach session to request object
                req.sessionManager = sessionManager;
                return sessionManager.getSessionUser(session.user_id);
                })
            .then(function(user) {
                if(user) {
                    req.user = user;
                }
                next();
            })
            .catch((error) => {
                console.error("Session validation error:", error);
                res.status(401).json({error: error.message});
            });
    }

    public static ValidateCSRF(req: Request, res: Response, next: NextFunction) {
        const csrfToken = req.headers['x-csrf-token'] || req.body.csrfToken;
        if (!csrfToken) {
            res.status(403).json({error: "Forbidden: CSRF token is missing"});
            return;
        }

        const session = req.session;
        const sessionManager = new SessionManager();
        req.sessionManager = sessionManager;

        if (!session) {
            res.status(401).json({error: "Unauthorized: No session found"});
            return;
        }

        if(!sessionManager.validateCSRFToken(session, csrfToken)) {
            res.status(403).json({error: "Forbidden: Invalid CSRF token"});
            return;
        }
        // CSRF token is valid, proceed to the next middleware
        next();
    }
}

export default Authorization;