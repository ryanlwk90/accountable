from fastapi.testclient import TestClient


def test_search_blank_query_returns_empty(api: TestClient) -> None:
    for query in ["", "   "]:
        res = api.get("/api/search", params={"q": query})
        assert res.status_code == 200
        assert res.json() == {"organizations": [], "contacts": [], "deals": []}


def test_search_matches_case_insensitively(api: TestClient) -> None:
    org = api.post("/api/organizations", json={"name": "Acme Robotics"}).json()
    contact = api.post("/api/contacts", json={"name": "Alice Acme", "organization_id": org["id"]}).json()
    deal = api.post(
        "/api/deals",
        json={
            "name": "Acme Expansion",
            "organization_id": org["id"],
            "main_contact_id": contact["id"],
            "stage": "new",
            "value": 10000,
            "probability": 25,
            "close_date": "2026-12-31",
        },
    ).json()

    res = api.get("/api/search", params={"q": "aCmE"})
    assert res.status_code == 200
    data = res.json()
    assert data["organizations"] == [{"id": org["id"], "name": "Acme Robotics"}]
    assert data["contacts"] == [{"id": contact["id"], "name": "Alice Acme"}]
    assert data["deals"] == [{"id": deal["id"], "name": "Acme Expansion"}]


def test_search_no_matches_returns_empty(api: TestClient) -> None:
    api.post("/api/organizations", json={"name": "Northwind"})
    res = api.get("/api/search", params={"q": "zzzznotfound"})
    assert res.status_code == 200
    assert res.json() == {"organizations": [], "contacts": [], "deals": []}
