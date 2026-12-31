import {Router} from "express";
import Authorization from "../../middlewares/auth.middleware";
const HooksController = require("../hooks/hooks.controller");

const router = Router();

router.post("/api/v1/hooks/merge", Authorization.RequiresLogin, HooksController.createWebhook)

export default router;