"""Push the assembled Space context to Hugging Face and sync its settings.

Run by ``.github/workflows/deploy-reflective-api.yml`` after ``build-space.sh``:

    uv run --no-project --with huggingface_hub python \
        apps/api-reflective-learning/deploy/deploy_space.py <context-dir>

Environment:
    HF_TOKEN: Hugging Face write token (GitHub secret).
    HF_SPACE_ID: ``<owner>/<space>``; the Space is created as a public Docker Space if missing.
    SPACE_SECRET_<NAME>: copied to the Space as secret ``<NAME>`` when non-empty.
    SPACE_VAR_<NAME>: copied to the Space as variable ``<NAME>`` when non-empty.

Secrets go to the Space's encrypted settings, never into the uploaded files.
"""

from __future__ import annotations

import os
import sys
from collections.abc import Mapping

SECRET_PREFIX = "SPACE_SECRET_"
VAR_PREFIX = "SPACE_VAR_"


def prefixed(env: Mapping[str, str], prefix: str) -> dict[str, str]:
    """Return non-empty ``env`` entries starting with ``prefix``, with the prefix removed.

    Args:
        env: Environment mapping to read.
        prefix: Prefix that marks a Space setting, e.g. ``SPACE_SECRET_``.

    Returns:
        Setting name to value, skipping blank values so optional settings stay unset.
    """
    return {
        key.removeprefix(prefix): value.strip()
        for key, value in env.items()
        if key.startswith(prefix) and value.strip()
    }


def main(context_dir: str) -> int:  # pragma: no cover - network side effects
    """Create or update the Space, sync settings, then upload ``context_dir``.

    Args:
        context_dir: Directory produced by ``build-space.sh``.

    Returns:
        Process exit code.
    """
    from huggingface_hub import HfApi

    space_id = os.environ["HF_SPACE_ID"]
    api = HfApi(token=os.environ["HF_TOKEN"])
    api.create_repo(space_id, repo_type="space", space_sdk="docker", exist_ok=True)
    for name, value in prefixed(os.environ, SECRET_PREFIX).items():
        api.add_space_secret(space_id, name, value)
    for name, value in prefixed(os.environ, VAR_PREFIX).items():
        api.add_space_variable(space_id, name, value)
    commit = api.upload_folder(
        folder_path=context_dir,
        repo_id=space_id,
        repo_type="space",
        commit_message=f"Deploy {os.environ.get('GITHUB_SHA', 'local build')[:12]}",
        delete_patterns=["wheels/*.whl"],
    )
    print(f"Deployed {space_id}: {commit.commit_url}")
    return 0


if __name__ == "__main__":  # pragma: no cover
    sys.exit(main(sys.argv[1]))
