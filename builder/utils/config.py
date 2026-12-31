import json
import os
import sys
from threading import Lock
import boto3

secret_storage_config = {
    "GIT_ACCESS_TOKEN_KEY": {
        "get_key": {
            "value": os.getenv("GIT_ACCESS_TOKEN_KEY")
        }
    }
}

conf_type = {
    "GIT_ACCESS_TOKEN_KEY": "secret",
    "GIT_REPO_NAME": "env",
    "GIT_USER_NAME": "env",
    "S3_BUCKET": "env",
    "VERSION_ID": "env",
    "BRANCH_NAME": "env",
    "BRANCH_ID": "env",
    "DOMAIN": "env",
    "REQUEST_TYPE": "env",
    "DEPLOYMENT_ID": "env",
    "REPO_ID": "env"
}

class Config:
    _instance = None
    _lock = Lock()
    _initialized = False

    def __init__(self):
        if Config._initialized:
            return
        self.client = boto3.client('secretsmanager')
        Config._initialized = True
        self.config = {}

    def __new__(cls, *args, **kwargs):
        if not cls._instance:
            with cls._lock:
                if not cls._instance:
                    cls._instance = super().__new__(cls)
        return cls._instance

    def get_secret(self, key):
        response = self.client.get_secret_value(
            SecretId=key
        )
        if not response:
            raise Exception("unable to retrieve secrets from aws")
        secret = response.get("SecretString")
        return json.loads(secret)

    def initialize(self):
        try:
            print("Initializing config for container")
            for key, value in conf_type.items():
                if value == "secret":
                    storage_conf = secret_storage_config[key]
                    key_in_secrets = storage_conf.get("get_key").get("value")
                    secret_conf =  self.get_secret(key_in_secrets)
                    self.config = self.config | secret_conf
                else:
                    self.config[key] = os.getenv(key)
            print("Initializing config successful, loaded all secrets and env vars in config")
            return self
        except Exception as e:
            print("error occurred while extracting configurations", e)
            sys.exit(1)

    def get_config(self):
        return self.config






