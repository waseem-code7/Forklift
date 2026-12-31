import {Router} from "express";
const proxyController = require("../proxy/proxy.controller");
const router = Router();

router.get("/proxy/*path", proxyController.requestBuildFilesFromS3)

export default router;