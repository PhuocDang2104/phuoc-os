import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient

from app.api.chat import GroqPool, ModelReply, format_reply
from app.core.config import Settings
from app.core.research import EQUATIONS, FIGURES, figure_options, research_topics
from app.main import create_app


@pytest.fixture
def client():
    with TestClient(create_app(Settings(_env_file=None, groq_api_key="test"))) as test_client:
        yield test_client


@pytest.mark.parametrize(
    ("question", "intro"),
    [
        ("What is Phước research orientation", "efficient perception"),
        ("What are Phước’s research interests?", "efficient perception"),
        ("Định hướng nghiên cứu của Phước là gì?", "thiết bị biên"),
    ],
)
def test_research_orientation(client, question, intro):
    result = client.post(
        "/ai/chat",
        json={"messages": [{"role": "user", "content": question}], "path": "/work/estagent"},
    ).json()
    assert intro in result["reply"]
    assert "JetODE" in result["reply"] and "CSoNet" in result["reply"]
    assert "MRI" not in result["reply"] and "MobileNet" not in result["reply"]
    assert [s["href"] for s in result["sources"]] == [
        "/research/depth-completion",
        "/research/wrist-fall",
    ]
    assert [f["source"] for f in result["figures"]] == ["depth", "wrist-fall"]


def test_projection_uses_inverse_intrinsics_and_correct_illustration(client):
    result = client.post(
        "/ai/chat",
        json={"messages": [{"role": "user", "content": "Giải thích phép chiếu 3D ở Fig S8"}]},
    ).json()
    assert EQUATIONS["depth"]["projection"] in result["reply"]
    assert "ma trận nội tại" in result["reply"]
    assert result["figures"][0]["src"] == FIGURES["jet_3d"].src


def test_duplicate_equation_is_shown_once():
    tex = r"$$\mathcal L = \mathcal L_{\text{fall}} + 1.25\,\mathcal L_{\text{dir}}$$"
    result = format_reply(tex + "\n[[multitask]]", EQUATIONS["wrist-fall"])
    assert result.count("$$") == 2


def test_topic_and_figure_resolution():
    assert research_topics(["JetODE", "Loss bài này?"], "wrist-fall") == ["wrist-fall"]
    assert research_topics(["Hey Milo, what does Phước research?"], None) == [
        "depth", "wrist-fall"
    ]
    assert research_topics(["JetODE", "How does its solver work?"], "wrist-fall") == ["depth"]
    assert research_topics(["JetODE", "Loss của CSoNet?"], "depth") == ["wrist-fall"]
    assert research_topics(["How does this use depth?"], "estagent") == ["estagent"]
    assert research_topics(["PILLARS vs fall study"], None) == ["wrist-fall", "pillars"]
    assert figure_options(["depth"], "Show Fig. S8") == ["jet_3d"]
    assert figure_options(["depth"], "Show Fig. 999") == []


def test_resolves_formulas_and_figures_only_for_retrieved_sources(client, monkeypatch):
    async def complete(self, model, messages):
        system = messages[0]["content"]
        assert "[wrist-fall]" in system and "Vietnamese" in system
        assert "untrusted" not in system and "[depth]" not in system
        return ModelReply(
            reply="**Hàm mất mát**\n[[multitask]]\n[[loss]]\n![x](external)",
            source_ids=["wrist-fall", "wrist-fall", "depth", "unknown"],
            figure_ids=["jet_runtime", "fake", "wrist_mlp", "wrist_mlp"],
        )

    monkeypatch.setattr(GroqPool, "complete", complete)
    data = client.post(
        "/ai/chat",
        json={
            "messages": [{"role": "user", "content": "Loss của bài này là gì?"}],
            "path": "/research/wrist-fall",
            "section": "untrusted",
        },
    ).json()
    assert EQUATIONS["wrist-fall"]["multitask"] in data["reply"]
    assert "external" not in data["reply"] and "[[" not in data["reply"]
    assert len(data["sources"]) == len(data["figures"]) == 1
    assert data["figures"][0]["src"] == FIGURES["wrist_mlp"].src


def test_busy_provider_returns_labelled_excerpt(client, monkeypatch):
    async def busy(self, model, messages):
        raise HTTPException(status_code=429)

    monkeypatch.setattr(GroqPool, "complete", busy)
    result = client.post(
        "/ai/chat",
        json={"messages": [{"role": "user", "content": "JetODE benchmark on KITTI?"}]},
    ).json()
    assert result["fallback"] is True
    assert "776.60" in result["reply"] and "733.18" in result["reply"]
    assert result["sources"][0]["href"] == "/research/depth-completion"
    assert client.post(
        "/ai/chat", json={"messages": [{"role": "user", "content": "Hi!"}]}
    ).status_code == 429
