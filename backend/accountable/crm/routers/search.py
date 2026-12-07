from fastapi import APIRouter, Depends
from sqlalchemy import select

from accountable import db
from accountable.auth import get_current_user
from accountable.crm.tables import contacts, deals, organizations

router = APIRouter(prefix="/search", dependencies=[Depends(get_current_user)])

_LIMIT = 10


@router.get("")
def search(q: str = "") -> dict[str, list[dict[str, int | str]]]:
    term = q.strip()
    if not term:
        return {"organizations": [], "contacts": [], "deals": []}

    pattern = f"%{term}%"
    with db.reading() as conn:
        org_rows = conn.execute(
            select(organizations.c.id, organizations.c.name)
            .where(organizations.c.name.ilike(pattern))
            .order_by(organizations.c.name)
            .limit(_LIMIT)
        ).all()
        contact_rows = conn.execute(
            select(contacts.c.id, contacts.c.name)
            .where(contacts.c.name.ilike(pattern))
            .order_by(contacts.c.name)
            .limit(_LIMIT)
        ).all()
        deal_rows = conn.execute(
            select(deals.c.id, deals.c.name).where(deals.c.name.ilike(pattern)).order_by(deals.c.name).limit(_LIMIT)
        ).all()

    return {
        "organizations": [{"id": row.id, "name": row.name} for row in org_rows],
        "contacts": [{"id": row.id, "name": row.name} for row in contact_rows],
        "deals": [{"id": row.id, "name": row.name} for row in deal_rows],
    }
