import {ForkliftRequest} from "../../interfaces/requests";

declare global {
    namespace Express {
        interface Request extends ForkliftRequest {}
    }
}