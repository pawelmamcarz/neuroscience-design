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
    # Publish a text-only package. The Directory manages its listing icon separately.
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
    del index[icon]
    del plugin["icon"]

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

    # Keep the optional field-case library in the full GitHub release.
    cases = skill + "examples/field-cases/"
    extras = ("ai-draft-regenerate.md", "erp-order-entry-experts.md")
    for path in paths:
        if path == skill + "examples/README.md":
            lines = git("show", ref + ":" + path).split("## Field cases")[0].splitlines()
            local = [line for line in lines if not any(name in line for name in extras)]
            put(path, "\n".join(local).rstrip() + "\n\nMore examples, including AI drafts and expert ERP workflows, are in the full GitHub release.\n")
        elif path == skill + "SKILL.md":
            put(path, git("show", ref + ":" + path).replace("an expert counterexample and", "a scored flow and") + "\n")
        elif path.startswith(cases) or path in [skill + "examples/" + name for name in extras]:
            del index[path]
        elif path == skill + "references/fix-pitfalls.md":
            lines = git("show", ref + ":" + path).splitlines()
            questions = [line for line in lines if line.startswith(("#", "**Ask before merge.", "- [ ]"))]
            put(path, "\n\n".join(questions) + "\n")
        elif path.startswith(skill + "patterns/") and path.endswith(".md"):
            text = git("show", ref + ":" + path)
            if "field-cases/" in text:
                lines = [line for line in text.splitlines() if not line.startswith("- Field cases,")]
                put(path, "\n".join(lines) + "\n")
    put(cases + "README.md", "# Anonymized field cases\n\nThe full case library is in the "
        f"[GitHub release](https://github.com/pawelmamcarz/neuroscience-design/tree/{tag}/{cases}). "
        "Examples are not evidence about the interface under review.\n")
    readme = Path(__file__).with_name("README.template.md").read_text()
    put("README.md", readme.format(version=number, count=count))
    with tempfile.TemporaryDirectory() as tmp:
        env = dict(os.environ, GIT_INDEX_FILE=os.path.join(tmp, "index"))
        records = "".join(f"{info}\t{path}\n" for path, info in index.items())
        subprocess.run(["git", "update-index", "--index-info"], input=records, text=True, env=env, check=True)
        tree = subprocess.check_output(["git", "write-tree"], env=env, text=True).strip()
    size = sum(int(line.split()[3]) for line in git("ls-tree", "-rl", tree).splitlines())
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
