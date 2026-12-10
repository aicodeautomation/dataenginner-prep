def test_first_load_embeds_everything(impl):
    up, dele = impl.plan_sync({"faq": ["a", "b"]}, {})
    assert up == {"faq#0": "a", "faq#1": "b"} and dele == []


def test_only_changed_chunks_and_deletes(impl):
    h = impl.content_hash
    index = {"faq#0": h("a"), "faq#1": h("b"), "faq#2": h("c"), "old#0": h("x")}
    up, dele = impl.plan_sync({"faq": ["a", "B!"]}, index)
    assert up == {"faq#1": "B!"}
    assert dele == ["faq#2", "old#0"]


def test_rerun_is_a_no_op(impl):
    docs = {"faq": ["a", "b"], "terms": ["t"]}
    up, _ = impl.plan_sync(docs, {})
    index = {cid: impl.content_hash(text) for cid, text in up.items()}
    assert impl.plan_sync(docs, index) == ({}, [])


def test_hash_is_stable(impl):
    assert impl.content_hash("same") == impl.content_hash("same") != impl.content_hash("other")
