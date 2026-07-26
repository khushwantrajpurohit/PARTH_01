import os
import json
import pickle
from pathlib import Path


class ModelRegistry:
    def __init__(self, base_dir: str = None):
        self.base_dir = Path(base_dir or "models")
        self.base_dir.mkdir(parents=True, exist_ok=True)
        self._manifest_path = self.base_dir / "manifest.json"
        self._manifest = self._load_manifest()

    def _load_manifest(self) -> dict:
        if self._manifest_path.exists():
            with open(self._manifest_path) as f:
                return json.load(f)
        return {}

    def _save_manifest(self):
        with open(self._manifest_path, "w") as f:
            json.dump(self._manifest, f, indent=2)

    def save_model(self, name: str, model_obj, metadata: dict = None):
        entries = self._manifest.get(name, [])
        version = len(entries) + 1
        filename = f"{name}_v{version}.pkl"
        filepath = self.base_dir / filename

        with open(filepath, "wb") as f:
            pickle.dump(model_obj, f)

        entry = {
            "version": version,
            # Store a path relative to the registry directory.  Storing
            # "models/..." here caused load_model() to look in models/models/.
            "path": filename,
            "metadata": metadata or {},
        }
        entries.append(entry)
        self._manifest[name] = entries
        self._save_manifest()

    def load_model(self, name: str, version: int = None):
        entries = self._manifest.get(name)
        if not entries:
            raise ValueError(f"Model '{name}' not found in registry")

        if version is None:
            entry = entries[-1]
        else:
            matches = [e for e in entries if e["version"] == version]
            if not matches:
                raise ValueError(f"Model '{name}' version {version} not found")
            entry = matches[0]

        filepath = self.base_dir / Path(entry["path"]).name
        with open(filepath, "rb") as f:
            return pickle.load(f)

    def list_models(self) -> list:
        result = []
        for name, entries in self._manifest.items():
            for entry in entries:
                result.append(
                    {
                        "name": name,
                        "version": entry["version"],
                        "metadata": entry["metadata"],
                    }
                )
        return result
