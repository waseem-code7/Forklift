import {IAuthRepository, ISessionService, SESSION, SESSION_ID, USER} from "../../../interfaces/auth";
import moment from "moment";
import {v4 as uuidv4} from "uuid";
import {AuthRepository} from "../../../repositories/auth/auth.repo";

class SessionManager implements ISessionService {
    private authRepository: IAuthRepository;

    constructor() {
        this.authRepository = AuthRepository.getInstance();
    }

    async validateSession(sessionId: SESSION_ID, config: Record<string, any>): Promise<{
        isValidSession: boolean;
        session: SESSION | null;
    }> {
        const session = await this.authRepository.getSessionById(sessionId);
        if (session === null) {
            return {
                isValidSession: false,
                session: session
            }
        }

        const expirationDate = moment(session.expires_at).utc();
        const today = moment().utc();

        if(today.isBefore(expirationDate)) {
            return {
                isValidSession: true,
                session: session
            }
        }

        return {
            isValidSession: false,
            session: session
        }
    }

    async getSessionUser(user_id: string): Promise<USER | null> {
        return await this.authRepository.getUserById(user_id);
    }

    async touchSession(session: SESSION, config?: Record<string, any>): Promise<void> {
        const expirationDate = moment(session.expires_at).utc();
        const today = moment().utcOffset(config?.timezoneOffset);
        const diff = today.diff(expirationDate, 'days');
        if (diff === 1) {
            await this.authRepository.touchSession(session.id);
        }
    }

    async deleteSession(sessionId: SESSION_ID): Promise<void> {
        await this.authRepository.deleteSession(sessionId);
    }

    async getCSRFToken(sessionId: SESSION_ID): Promise<string> {
        const session = await this.authRepository.getSessionById(sessionId);
        if (!session) {
            throw new Error("Session not found");
        }

        if (session.csrf_token) {
            return session.csrf_token;
        }

        const csrfToken = uuidv4();

        const updatedSession = await this.authRepository.updateSessionCSRF(sessionId, csrfToken);

        if (updatedSession) {
            return updatedSession.csrf_token!;
        }

        throw new Error("Error updating CSRF token for session");
    }

    validateCSRFToken(session: SESSION, csrfToken: string): boolean {
        if (!session || !session.csrf_token || !csrfToken) {
            return false;
        }
        return session.csrf_token === csrfToken;
    }

}

export  default SessionManager;