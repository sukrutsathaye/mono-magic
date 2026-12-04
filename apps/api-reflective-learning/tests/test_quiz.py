"""MCQ quiz lifecycle and subjective answer grading."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

import httpx

Auth = Callable[..., dict[str, str]]
QUIZ = "/api/v1/topics/legacy-proton/quizzes/mcq"


async def _json(response: httpx.Response, status: int = 200) -> Any:
    assert response.status_code == status, response.text
    return response.json()


async def _start(client: httpx.AsyncClient, auth: Auth, **body: Any) -> Any:
    payload = {"maxParagraphIndex": 48, "count": 4} | body
    return await _json(await client.post(QUIZ, json=payload, headers=auth()), 201)


async def test_quiz_only_uses_read_paragraphs_and_hides_answers(
    client: httpx.AsyncClient, auth: Auth
) -> None:
    session = await _start(client, auth, maxParagraphIndex=9, count=20)
    assert session["topicId"] == "legacy-proton"
    assert session["maxParagraphIndex"] == 9
    questions = session["questions"]
    assert questions
    assert all(q["paragraphIndex"] <= 9 for q in questions)
    first = questions[0]
    assert set(first) == {"id", "paragraphIndex", "keyword", "prompt", "options"}
    assert len(first["options"]) >= 2
    assert len({o["id"] for o in first["options"]}) == len(first["options"])


async def test_submitting_scores_answers_once(client: httpx.AsyncClient, auth: Auth) -> None:
    session = await _start(client, auth)
    questions = session["questions"]
    assert len(questions) == 4
    keyed = await _json(
        await client.get("/api/v1/topics/legacy-proton/curation/keywords", headers=auth("teacher"))
    )
    assert keyed  # teacher view works alongside quizzes

    # Answer the first question with its keyword (the correct answer for cloze items),
    # the second with a wrong option, and skip the rest.
    right, wrong = questions[0], questions[1]
    wrong_choice = next(o["text"] for o in wrong["options"] if o["text"] != wrong["keyword"])
    answers = [
        {"questionId": right["id"], "selectedAnswer": right["keyword"].upper()},
        {"questionId": wrong["id"], "selectedAnswer": wrong_choice},
    ]
    submit = f"/api/v1/quizzes/mcq/{session['sessionId']}/submit"
    result = await _json(await client.post(submit, json={"answers": answers}, headers=auth()))
    assert result["sessionId"] == session["sessionId"]
    assert result["totalCount"] == 4
    assert result["correctCount"] == 1
    assert result["scorePercent"] == 25.0
    evaluation = {e["questionId"]: e for e in result["evaluations"]}
    assert evaluation[right["id"]]["isCorrect"] is True
    assert evaluation[right["id"]]["paragraphIndex"] == right["paragraphIndex"]
    assert evaluation[wrong["id"]]["correctAnswer"] == wrong["keyword"]
    assert evaluation[questions[2]["id"]]["selectedAnswer"] == ""

    again = await _json(await client.post(submit, json={"answers": answers}, headers=auth()), 409)
    assert again["code"] == "CONFLICT"


async def test_quiz_errors(client: httpx.AsyncClient, auth: Auth) -> None:
    session = await _start(client, auth)
    submit = f"/api/v1/quizzes/mcq/{session['sessionId']}/submit"
    answer = [{"questionId": session["questions"][0]["id"], "selectedAnswer": "x"}]

    other_user = await client.post(submit, json={"answers": answer}, headers=auth(sub="user-2"))
    assert other_user.status_code == 404
    stranger = [{"questionId": "not-in-quiz", "selectedAnswer": "x"}]
    assert (
        await client.post(submit, json={"answers": stranger}, headers=auth())
    ).status_code == 422
    assert (await client.post(submit, json={"answers": []}, headers=auth())).status_code == 422
    missing = await client.post(
        "/api/v1/quizzes/mcq/nope/submit", json={"answers": answer}, headers=auth()
    )
    assert missing.status_code == 404

    no_topic = await client.post(
        "/api/v1/topics/nope/quizzes/mcq", json={"maxParagraphIndex": 1}, headers=auth()
    )
    assert no_topic.status_code == 404
    bad = await client.post(QUIZ, json={"maxParagraphIndex": -1}, headers=auth())
    assert bad.status_code == 422


async def _submit_all(client: httpx.AsyncClient, auth: Auth, session: Any) -> Any:
    answers = [
        {"questionId": q["id"], "selectedAnswer": q["keyword"]} for q in session["questions"]
    ]
    submit = f"/api/v1/quizzes/mcq/{session['sessionId']}/submit"
    return await _json(await client.post(submit, json={"answers": answers}, headers=auth()))


async def test_quiz_without_count_offers_every_question_read(
    client: httpx.AsyncClient, auth: Auth
) -> None:
    availability = await _json(
        await client.get(f"{QUIZ}/availability?maxParagraphIndex=9", headers=auth())
    )
    assert availability["topicId"] == "legacy-proton"
    assert availability["maxParagraphIndex"] == 9
    assert availability["totalCount"] == availability["unseenCount"] > 0
    session = await _start(client, auth, maxParagraphIndex=9, count=None)
    assert len(session["questions"]) == availability["totalCount"]


async def test_retakes_never_repeat_submitted_questions(
    client: httpx.AsyncClient, auth: Auth
) -> None:
    first = await _start(client, auth, maxParagraphIndex=9, count=2)
    abandoned = await _start(client, auth, maxParagraphIndex=9, count=2)
    assert abandoned["questions"]  # an unsubmitted quiz does not use questions up
    await _submit_all(client, auth, first)
    seen = {q["id"] for q in first["questions"]}

    availability = await _json(
        await client.get(f"{QUIZ}/availability?maxParagraphIndex=9", headers=auth())
    )
    assert availability["unseenCount"] == availability["totalCount"] - 2
    retake = await _start(client, auth, maxParagraphIndex=9, count=None)
    assert seen.isdisjoint(q["id"] for q in retake["questions"])
    assert len(retake["questions"]) == availability["unseenCount"]

    await _submit_all(client, auth, retake)
    exhausted = await _json(
        await client.post(QUIZ, json={"maxParagraphIndex": 9}, headers=auth()), 422
    )
    assert "answered every question" in exhausted["message"]
    other = await client.post(QUIZ, json={"maxParagraphIndex": 9}, headers=auth(sub="user-2"))
    assert other.status_code == 201  # seen questions are tracked per student


async def test_quiz_order_is_random(client: httpx.AsyncClient, auth: Auth) -> None:
    orders = {
        tuple(q["id"] for q in (await _start(client, auth, count=None))["questions"])
        for _ in range(5)
    }
    assert len(orders) > 1


async def test_grades_subjective_answers_by_similarity(
    client: httpx.AsyncClient, auth: Auth
) -> None:
    questions = await _json(
        await client.get("/api/v1/topics/legacy-black-hole/subjective-questions", headers=auth())
    )
    question = questions[0]
    path = f"/api/v1/subjective-questions/{question['id']}/grade"
    good = await _json(
        await client.post(
            path, json={"userAnswer": " ".join(question["referenceSentences"])}, headers=auth()
        )
    )
    assert good["questionId"] == question["id"]
    assert good["band"] == "correct"
    assert good["similarityScore"] >= 0.75
    assert good["feedback"].startswith("Great answer")
    poor = await _json(
        await client.post(path, json={"userAnswer": "bananas are yellow"}, headers=auth())
    )
    assert poor["similarityScore"] < good["similarityScore"]
    assert poor["referenceAnswer"]

    empty = await client.post(path, json={"userAnswer": ""}, headers=auth())
    assert empty.status_code == 422
    unknown = await client.post(
        "/api/v1/subjective-questions/nope/grade", json={"userAnswer": "x"}, headers=auth()
    )
    assert unknown.status_code == 404
