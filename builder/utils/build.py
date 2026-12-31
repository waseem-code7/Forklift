import os
from utils.common import run_shell_command, get_app_absolute_path, get_all_immediate_directories_in_repository, \
    print_directory_structure

def check_if_node_modules_folder():
    path = get_app_absolute_path()
    repository_path = os.path.join(path, "repository")
    files = os.listdir(repository_path)
    if "node_modules" not in files:
        raise Exception("Something went wrong, while installing node modules")

def verify_and_get_build_conf(folders_before_build):
    try:
        path = os.path.join(get_app_absolute_path(), "repository")
        folders_after_build = get_all_immediate_directories_in_repository(path)
        config = {
            "before_build": folders_before_build,
            "after_build": folders_after_build,
            "build_folder": list(folders_after_build - folders_before_build)[0] or None
        }
        if config.get("build_folder") is None:
            raise Exception("Build folder not found")
        print(f"Potential Build Folder ::: {config.get("build_folder")}", end="\n")
        return config
    except Exception as e:
        print("HORRIBLE ERROR in verify_and_get_build_conf")


def build_project():
    path = os.path.join(get_app_absolute_path(), "repository")
    folders_before_build = get_all_immediate_directories_in_repository(path)
    print("Scanning through all the files before building the project")
    result = run_shell_command("npm run build", "/repository", verify_and_get_build_conf, folders_before_build)
    return result

def install_dependencies():
    run_shell_command("npm install", "/repository", check_if_node_modules_folder)

def scan_for_build_files(config):
    path = get_app_absolute_path()
    build_path = os.path.join(path, "repository", config.get("build_folder"))
    print("Printing all build files generated below")
    print_directory_structure(build_path)
    print("Build done.")

