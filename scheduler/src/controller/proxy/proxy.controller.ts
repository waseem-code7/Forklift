import {Request, Response} from "express";
import S3Service from "../../services/proxy/s3.service";
const mime = require("mime-types");
const requestBuildFilesFromS3 = async (req: Request, res: Response) => {
    try {
        const s3Service = new S3Service()
        const actualHost = req.headers["actual-forklift-host"];
        if (typeof actualHost !== "string") {
            return res.status(400).json({})
        }
        const domain = actualHost.split(".")[0];
        const path = req.path;
        const pathInS3 = path.split("/proxy/")[1];
        const contentType = mime.lookup(path) || "application/octet-stream";
        const body = await s3Service.getBuildFilesFromS3(domain, pathInS3);
        res.setHeader("Content-type", contentType);
        return body.pipe(res);
    }
    catch (err) {
        console.error(err);
        return res.sendStatus(400);
    }
}

module.exports = {
    requestBuildFilesFromS3: requestBuildFilesFromS3
}