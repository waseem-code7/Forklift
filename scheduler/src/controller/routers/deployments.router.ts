import Router from 'express'
import Authorization from "../../middlewares/auth.middleware";
const deploymentController = require("../deployments/deployments.controller");

const router =  Router();

router.post("/api/v1/repository", Authorization.RequiresLogin, deploymentController.addRepository);
router.post("/api/v1/branch", Authorization.RequiresLogin, deploymentController.addBranch);
router.post("/api/v1/deployment", Authorization.RequiresLogin, deploymentController.addBranch);

export default router;