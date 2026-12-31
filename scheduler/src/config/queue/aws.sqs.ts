export enum QUEUES {
    DEPLOYMENT_JOB_QUEUE = "DEPLOYMENT_JOB_QUEUE",
}

export const S3_BUCKET = process.env.S3_BUCKET || "forklift-builds";

export const QUEUE_URL_MAP: Record<QUEUES, string> = {
    DEPLOYMENT_JOB_QUEUE : process.env.AWS_DEPLOYMENT_JOB_QUEUE_URL || ""
} as const;