import json
import sys
import urllib.request

BASE_URL = "http://127.0.0.1:8000"


def http_get(path: str):
    with urllib.request.urlopen(BASE_URL + path) as response:
        return json.loads(response.read().decode("utf-8"))


def http_post(path: str, payload: dict):
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        BASE_URL + path,
        data=data,
        headers={"Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req) as response:
        return json.loads(response.read().decode("utf-8"))


def assert_true(condition: bool, message: str):
    if not condition:
        raise AssertionError(message)


def main():
    root = http_get("/")
    assert_true(root.get("status") == "ok", "Root endpoint failed")

    elements = http_get("/elements")
    assert_true(len(elements) == 118, f"Expected 118 elements, got {len(elements)}")

    hydrogen = http_get("/elements/H")
    assert_true(hydrogen.get("name_sr") == "Vodonik", "Hydrogen endpoint mismatch")

    compatible = http_post("/reactions/compatible-elements", {"composition": {"H": 4}})
    assert_true("C" in compatible.get("elements", []), "Expected C to be compatible with H4")

    atom_counts = http_post(
        "/reactions/atom-counts",
        {"composition": {"H": 4}, "element": "C"},
    )
    counts = [item["count"] for item in atom_counts.get("options", [])]
    assert_true(1 in counts and 2 in counts, f"Expected atom counts 1 and 2, got {counts}")

    resolved = http_post("/reactions/resolve", {"composition": {"H": 2, "O": 1}})
    formulas = [item["formula"] for item in resolved.get("compounds", [])]
    assert_true("H2O" in formulas, f"Expected H2O resolve result, got {formulas}")

    print("SMOKE TEST PASSED")
    print("- API root is up")
    print("- 118 elements loaded")
    print("- Reaction flow works for H4 + C")
    print("- H2O resolution works")


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"SMOKE TEST FAILED: {exc}")
        sys.exit(1)

