import {Router} from "express";
import Authorization from "../../middlewares/auth.middleware";
const LoginController = require("../auth/oauth/login.controller");
const SessionController = require("../auth/sessions/session");

const router = Router();

router.get("/v1/:type/login", LoginController.redirectToAuthProvider);
router.get("/auth/:type/callback", LoginController.handleOAuthCallback);

router.post("/csrf", Authorization.RequiresLogin, SessionController.getCSRFToken);

export default router;