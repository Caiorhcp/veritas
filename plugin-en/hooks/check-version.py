"""Says, at session start, whether a newer Veritas version exists.

Runs as a SessionStart hook. Installs nothing: prints one line and exits.

Always fails silently. A hook that runs on everyone's machine in every session
must not complain when offline, without `gh`, or without repo access — the cost
of daily noise is higher than the cost of a missed notice.
"""

import json
import os
import subprocess
import sys
from pathlib import Path

REPO = "Caiorhcp/veritas"
TIMEOUT = 6


def versao_instalada() -> str | None:
    raiz = os.environ.get("CLAUDE_PLUGIN_ROOT")
    manifesto = (Path(raiz) if raiz else Path(__file__).resolve().parent.parent) / (
        ".claude-plugin/plugin.json"
    )
    try:
        return json.loads(manifesto.read_text(encoding="utf-8")).get("version")
    except Exception:
        return None


def versao_publicada() -> str | None:
    try:
        r = subprocess.run(
            ["gh", "release", "view", "--repo", REPO, "--json", "tagName"],
            capture_output=True, text=True, timeout=TIMEOUT,
        )
        if r.returncode != 0:
            return None
        return json.loads(r.stdout)["tagName"].lstrip("v")
    except Exception:
        return None


def partes(v: str) -> tuple:
    return tuple(int(x) for x in v.split(".") if x.isdigit())


def main() -> int:
    tenho, la = versao_instalada(), versao_publicada()
    if not tenho or not la:
        return 0
    try:
        if partes(la) <= partes(tenho):
            return 0
    except Exception:
        if la == tenho:
            return 0
    print(f"Veritas v{la} is available (you have v{tenho}) — run /veritas-en:update")
    return 0


if __name__ == "__main__":
    sys.exit(main())
