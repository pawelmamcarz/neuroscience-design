"""Build the Directory tree from a stable tag without executing release code."""
import json
import os
import tempfile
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
    index = {p: line.split("\t")[0] for p, line in zip(paths, files)}
    index[icon] = "100644 blob " + git("rev-parse", parent + ":" + icon)

    def put(path, text):
        index[path] = "100644 blob " + git("hash-object", "-w", "--stdin", data=text)

    # Directory updates must match the identity of the accepted v2.2.4 listing.
    # Do not inherit a rejected candidate's identity from the branch tip.
    if plugin.get("displayName", "Neuroscience Design") != "Neuroscience Design":
        raise ValueError("A display name change requires Directory review")
    plugin["author"] = {"name": "pawelmamcarz", "url": "https://github.com/pawelmamcarz"}
    put(".claude-plugin/plugin.json", json.dumps(plugin, ensure_ascii=False, indent=2) + "\n")
    market = ".claude-plugin/marketplace.json"
    doc = json.loads(git("show", ref + ":" + market))
    doc["owner"]["name"] = "Paweł Mamcarz"
    put(market, json.dumps(doc, ensure_ascii=False, indent=2) + "\n")

    # Directory policy review has a 500 KiB text budget. Keep every case's
    # fix and check locally, with the full evidence at the pinned release.
    cases = skill + "examples/field-cases/"
    for path in paths:
        if not path.startswith(cases) or not path.endswith(".md") or path.endswith("/README.md"):
            continue
        lines = git("show", ref + ":" + path).splitlines()
        titles = [line for line in lines if line.startswith("### ")]
        fixes = [line for line in lines if line.startswith("- **Fix:**")]
        checks = [line for line in lines if line.startswith("- **Check to reuse:**")]
        if not titles or not len(titles) == len(fixes) == len(checks):
            raise ValueError(f"Unexpected case format: {path}")
        compact = [lines[0], "", "Anonymized examples. These are checks to reuse, not evidence about another product.",
                   f"[Full cases and evidence](https://github.com/pawelmamcarz/neuroscience-design/blob/{tag}/{path})", ""]
        for heading, fix, check in zip(titles, fixes, checks):
            compact.extend([heading, "", fix, check, ""])
        put(path, "\n".join(compact))
    readme = Path(__file__).with_name("README.template.md").read_text()
    put("README.md", readme.format(version=number, count=count))
    with tempfile.TemporaryDirectory() as tmp:
        env = dict(os.environ, GIT_INDEX_FILE=os.path.join(tmp, "index"))
        records = "".join(f"{info}\t{path}\n" for path, info in index.items())
        subprocess.run(["git", "update-index", "--index-info"], input=records, text=True, env=env, check=True)
        tree = subprocess.check_output(["git", "write-tree"], env=env, text=True).strip()
    size = sum(int(line.split()[3]) for line in git("ls-tree", "-rl", tree).splitlines()
               if not line.endswith("\t" + icon))
    if size > 500 * 1024:
        raise ValueError(f"Review text budget exceeded: {size} bytes")
    print(f"Directory text: {size} bytes")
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
