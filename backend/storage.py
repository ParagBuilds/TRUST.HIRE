"""Thread-safe persistent JSON storage for TrustHire Flask backend."""

import json
import os
import threading
from seed_data import create_initial_state

DATA_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data")
DB_PATH = os.path.join(DATA_DIR, "trusthire_db.json")
_LOCK = threading.Lock()


def load_db() -> dict:
    with _LOCK:
        os.makedirs(DATA_DIR, exist_ok=True)
        if not os.path.exists(DB_PATH):
            seed = create_initial_state()
            with open(DB_PATH, "w", encoding="utf-8") as f:
                json.dump(seed, f, indent=2)
            return seed
        try:
            with open(DB_PATH, "r", encoding="utf-8") as f:
                data = json.load(f)
            if not isinstance(data, dict) or "offers" not in data:
                raise ValueError("Invalid DB structure")
            return data
        except Exception:
            seed = create_initial_state()
            with open(DB_PATH, "w", encoding="utf-8") as f:
                json.dump(seed, f, indent=2)
            return seed


def save_db(state: dict) -> None:
    with _LOCK:
        os.makedirs(DATA_DIR, exist_ok=True)
        with open(DB_PATH, "w", encoding="utf-8") as f:
            json.dump(state, f, indent=2)


def reset_db() -> dict:
    fresh = create_initial_state()
    save_db(fresh)
    return fresh
