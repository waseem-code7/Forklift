import sys

from utils.build import install_dependencies, build_project, scan_for_build_files
from utils.config import Config
from utils.git import clone_repository
from utils.upload import S3Client
from utils.lambdaClient import LambdaClient


def init():
    conf = Config().initialize().get_config()
    s3Client = S3Client()
    lambdaClient = LambdaClient()
    try:
        clone_repository(conf.get("GIT_REPO_NAME"), conf.get("GIT_ACCESS_TOKEN"), conf.get("GIT_USER_NAME"), conf.get("BRANCH_NAME"))
        install_dependencies()
        build_config = build_project()
        scan_for_build_files(build_config)
        s3_base_path = s3Client.upload_dir_to_s3(f"repository/{build_config["build_folder"]}", conf.get("GIT_USER_NAME"), conf.get("S3_BUCKET"), conf.get("GIT_REPO_NAME"), conf.get("VERSION_ID"), conf.get("BRANCH_NAME"))
        lambdaClient.invoke_finalizer("success", conf, s3_base_path)
        sys.exit(0)
    except Exception as e:
        print(e)
        lambdaClient.invoke_finalizer("failed", conf, "")
        sys.exit(1)

if __name__ == "__main__":
    init()