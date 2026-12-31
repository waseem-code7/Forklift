import os

from utils.common import run_shell_command, get_app_absolute_path


def clone_repository(repo_name, access_token, user_name, branch="main", commit_id="", is_rollback=False):
    if not is_rollback:
        if access_token:
            git_command = f"git clone --branch {branch} https://{access_token}@github.com/{user_name}/{repo_name}.git repository"
            run_shell_command(git_command, None, verify_files_in_repository)
        else:
            git_command = f"git clone --branch {branch} https://github.com/{user_name}/{repo_name}.git repository"
            run_shell_command(git_command, None, verify_files_in_repository)
    else:
        pass

def verify_files_in_repository():
    path = get_app_absolute_path()
    repository_path = os.path.join(path, "repository")
    files = os.listdir(repository_path)
    if len(files) < 2:
        raise Exception("not enough files in repo")