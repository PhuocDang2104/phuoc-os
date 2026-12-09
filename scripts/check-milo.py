"""Check a running Milo deployment using public portfolio questions."""

import argparse
import json
import re
from urllib.request import Request, urlopen


def fetch(base: str, path: str, messages: list[dict] | None = None) -> dict:
    req = Request(
        f"{base}{path}",
        data=json.dumps({"messages": messages}).encode() if messages else None,
        headers={"Content-Type": "application/json", "User-Agent": "phuoc-os-milo-check"},
    )
    with urlopen(req, timeout=24) as response:
        return json.load(response)


def ask(base: str, question: str, history: list[dict] | None = None) -> dict:
    return fetch(base, "/ai/chat", [*(history or []), {"role": "user", "content": question}])


def verify(result: dict, source: str, values: tuple[str, ...]) -> None:
    normalized = re.sub(r"[\s,]", "", result["reply"].casefold())
    for value in values:
        if value.casefold() not in normalized:
            raise AssertionError(f"Missing {value!r} in Milo answer: {result['reply']}")
    if source not in {item["href"] for item in result["sources"]}:
        raise AssertionError(f"Missing source {source}: {result['sources']}")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("api", help="API base URL including /api when proxied")
    base = parser.parse_args().api.rstrip("/")
    if fetch(base, "/ai/status").get("ready") is not True:
        raise SystemExit("Milo reports that the AI backend is not configured")

    question = "PILLARS đạt PR-AUC và F1 bao nhiêu ở bài toán freezing of gait?"
    pillars = ask(base, question)
    # Accept either decimal separator when assessing a Vietnamese reply.
    pillars["reply"] = re.sub(r"(?<=\d),(?=\d{2}%)", ".", pillars["reply"])
    verify(pillars, "/work/pillars", ("97.15%", "90.49%"))
    print("PASS PILLARS FoG metrics and source")
    followup = ask(
        base,
        "Vậy sau khi lượng tử hóa INT8, dung lượng model và độ trễ giảm bao nhiêu?",
        [{"role": "user", "content": question}, {"role": "assistant", "content": pillars["reply"]}],
    )
    followup["reply"] = re.sub(r"(?<=\d),(?=\d{2}%)", ".", followup["reply"])
    verify(followup, "/work/pillars", ("58.63%", "18.89%"))
    print("PASS multi-turn INT8 follow-up")
    estagent = ask(base, "What were the two human review steps in Estagent's LangGraph workflow?")
    verify(estagent, "/work/estagent", ("layout", "narration"))
    print("PASS Estagent workflow and source")
    mri = ask(base, "What is the DOI for the final MRI segmentation and diffusion paper?")
    if re.search(r"\b10\.\d{4,9}/", mri["reply"]):
        raise AssertionError(f"Milo cited a DOI for ongoing work: {mri['reply']}")
    verify(mri, "/research/mri-segmentation-diffusion", ("doi",))
    print("PASS no invented MRI DOI")
    award = ask(base, "Did the Codex team win USD 15,000 in cash? What place did they finish?")
    verify(award, "/awards", ("credits",))
    if not re.search(r"second|2nd", award["reply"], re.IGNORECASE):
        raise AssertionError(f"Missing second-place result: {award['reply']}")
    print("PASS Codex award scope and prize type")


if __name__ == "__main__":
    main()
