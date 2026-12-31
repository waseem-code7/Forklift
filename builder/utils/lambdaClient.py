import os

import boto3
import json
class LambdaClient:

    def __init__(self):
        self.lambda_client = boto3.client('lambda')

    def invoke_finalizer(self, status, conf, s3_path):
        payload =  {
            "build": status,
            "deployment_id": conf.get("DEPLOYMENT_ID"),
            "branch_id": conf.get("BRANCH_ID"),
            "version_id": conf.get("VERSION_ID"),
            "repo_id": conf.get("REPO_ID"),
            "domain": conf.get("DOMAIN"),
            "git_access_token_key": os.getenv("GIT_ACCESS_TOKEN_KEY"),
            "s3_path": s3_path
        }

        response = self.lambda_client.invoke(
            FunctionName="forklift-completion-deamon",
            InvocationType='Event',
            Payload=json.dumps(payload)
        )
        return response