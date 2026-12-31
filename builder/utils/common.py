import subprocess
import os
from collections.abc import Callable


def get_app_absolute_path():
    cwd = "/app" if os.getenv(
        "ACTUAL_ENVIRONMENT") == "CONTAINER" else "/Users/waseem/Projects/forklift/forklift-builder-image"
    return cwd

def get_all_immediate_directories_in_repository(path):
    folders = set()
    for item in os.listdir(path):
        curr_item_path = os.path.join(path, item)
        if os.path.isdir(curr_item_path):
            folders.add(item)
    return folders

def print_directory_structure(base_path):
    def beautify(item, step):
        print(" " * step + " " + "-" * step + " " + item)
    def printer(path, step):
        for item in os.listdir(path):
            curr_item_path = os.path.join(path, item)
            beautify(item, step)
            if os.path.isdir(curr_item_path):
                printer(curr_item_path, step + 1)
    printer(base_path, 1)



def run_shell_command(command, cwd_dir="", verification_callback:Callable=None, *verification_callback_params):
    cwd = get_app_absolute_path()
    if command is None:
        raise Exception("No command provided")
    if cwd_dir:
       cwd += "/" + cwd_dir
    with subprocess.Popen(
        command,
        shell=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        cwd= cwd
    ) as proc:
        for line in proc.stdout:
            print(line.decode(), end='\n')
            proc.wait()
            exit_code = proc.returncode

    print(f"Command :: {command} :: exited with exit code {exit_code}... ", end="\n")

    if verification_callback:
        return verification_callback(*verification_callback_params)
