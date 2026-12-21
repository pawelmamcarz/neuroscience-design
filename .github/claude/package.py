"""Build the Directory tree from a stable tag without executing release code."""
import json
import re
import subprocess
import sys
from pathlib import Path


def git(*args, data=None):
    return subprocess.check_output(["git", *args], input=data, text=True).strip()


def version(value):
    if not re.fullmatch(r"(?:0|[1-9][0-9]*)(?:\.(?:0|[1-9][0-9]*)){2}", value):
        raise ValueError(f"Expected stable x.y.z version, got {value!r}")
    return tuple(map(int, value.split(".")))


def manifest(ref):
    return json.loads(git("show", ref + ":.claude-plugin/plugin.json"))


def package(tag):
    if not tag.startswith("v"):
        raise ValueError("Expected vX.Y.Z tag")
    number = tag[1:]
    target = version(number)
    ref = "refs/tags/" + tag
    plugin = manifest(ref)
    if plugin["name"] != "neuroscience-design" or plugin["version"] != number:
        raise ValueError("Plugin name or version does not match release")
    skill = "skills/neuroscience-design/"
    header = git("show", ref + ":" + skill + "SKILL.md").split("---", 2)[1]
    if f'  version: "{number}"' not in header.splitlines():
        raise ValueError("Skill version does not match release")
    roots = [".claude-plugin", "LICENSE", "commands", "skills"]
    entries = git("ls-tree", ref, "--", *roots).splitlines()
    if len(entries) != len(roots):
        raise ValueError("Incomplete package")
    files = git("ls-tree", "-r", ref, "--", *roots).splitlines()
    if any(not line.startswith(("100644 blob ", "100755 blob ")) for line in files):
        raise ValueError("Symlinks and submodules are not supported")
    paths = [line.split("\t", 1)[1] for line in files]
    if len([p for p in paths if p.endswith("/SKILL.md")]) != 1 or len([p for p in paths if p.startswith("commands/") and p.endswith(".md")]) != 9:
        raise ValueError("Review README template before changing skill or command count")
    count = sum(p.startswith(skill + "patterns/") and p.endswith(".md") for p in paths)
    if not count or plugin["icon"].removeprefix("./") not in paths:
        raise ValueError("Missing guides or icon")
    # Directory updates must retain the images from the live package.
    # The GitHub release and the website keep their own branding.
    parent = git("rev-parse", "refs/remotes/origin/dist/claude")
    icon = ".claude-plugin/icon.png"
    images = [p for p in paths if Path(p).suffix.lower() in {
        ".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp", ".avif",
        ".ico", ".woff", ".woff2", ".ttf", ".otf"
    }]
    if images != [icon] or plugin["icon"].removeprefix("./") != icon:
        raise ValueError("Check Directory image policy before changing media")
    approved = git("rev-parse", parent + ":" + icon)
    metadata = git("ls-tree", ref + ":.claude-plugin").splitlines()
    metadata = [line for line in metadata if not line.endswith("\ticon.png")]
    metadata.append(f"100644 blob {approved}\ticon.png")
    subtree = git("mktree", data="\n".join(metadata) + "\n")
    entries = [line for line in entries if not line.endswith("\t.claude-plugin")]
    entries.append(f"040000 tree {subtree}\t.claude-plugin")
    readme = Path(__file__).with_name("README.template.md").read_text()
    blob = git("hash-object", "-w", "--stdin", data=readme.format(version=number, count=count))
    entries.append(f"100644 blob {blob}\tREADME.md")
    tree = git("mktree", data="\n".join(entries) + "\n")
    current = version(manifest(parent)["version"])
    print(f"Checked {tag}, {count} guides, tree {tree}", flush=True)
    if target <= current:
        print("Already published to dist/claude or superseded. No push.")
        return
    commit = git("commit-tree", tree, "-p", parent, "-m", "Package Claude Directory " + tag)
    if sys.argv[2:] == ["--publish"]:
        git("push", "origin", commit + ":refs/heads/dist/claude")
    else:
        print("Dry run", commit)


if __name__ == "__main__":
    package(sys.argv[1])
