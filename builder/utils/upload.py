import os
import mimetypes

import boto3

from utils.common import get_app_absolute_path

class S3Client:
    def __init__(self):
        self.s3 = boto3.client('s3')

    def upload_dir_to_s3(self, dir_name, user_name, bucket, project_id, version_id, branch_name):
        print(f"Attempting to upload files at path {dir_name} to S3 Bucket {bucket}")
        s3_base_path = f"{user_name}/{project_id}/{branch_name}/{version_id}/"
        try:
            path = get_app_absolute_path()
            dir_path = os.path.join(path, dir_name)
            for root, dirs, files in os.walk(dir_path):
                for filename in files:
                    local_path = os.path.join(root, filename)
                    relative_path_in_s3 = os.path.relpath(local_path, dir_path)
                    s3_key = os.path.join(s3_base_path, relative_path_in_s3)
                    content_type, _ = mimetypes.guess_type(local_path)
                    extra_args = {'ContentType': content_type} if content_type else {}
                    print(f'Uploading {local_path} to s3://{bucket}/{s3_key}')
                    self.s3.upload_file(local_path, bucket, s3_key, ExtraArgs=extra_args)
            return s3_base_path
        except Exception as e:
            print(str(e))
            raise Exception("Error occurred while uploading build files to s3")






