from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import delete, insert, select, update

from accountable import db
from accountable.auth import get_current_user
from accountable.crm import schemas
from accountable.crm.tables import activities, contacts, deals

router = APIRouter(prefix="/activities", dependencies=[Depends(get_current_user)])


def _get(conn, activity_id: int):
    row = conn.execute(select(activities).where(activities.c.id == activity_id)).one_or_none()
    if row is None:
        raise HTTPException(404, "Activity not found")
    return row


@router.post("", status_code=201)
def add_activity(
    body: schemas.ActivityCreate, now: schemas.Now, user: str = Depends(get_current_user)
) -> schemas.Activity:
    values = body.model_dump()
    values["created_by"] = user
    values["updated_by"] = user
    if (values["contact_id"] is None) == (values["deal_id"] is None):
        raise schemas.FieldError({"contact_id": "Choose a contact or a deal, not both"})
    values["occurred_at"] = values["occurred_at"] or now
    with db.writing() as conn:
        for field, table in (("contact_id", contacts), ("deal_id", deals)):
            chosen = values[field]
            if chosen is not None and conn.scalar(select(table.c.id).where(table.c.id == chosen)) is None:
                raise schemas.FieldError({field: "That record no longer exists"})
        new_id = conn.execute(insert(activities).values(**values).returning(activities.c.id)).scalar_one()
        return schemas.Activity(**_get(conn, new_id)._mapping)


@router.patch("/{activity_id}")
def edit_activity(
    activity_id: schemas.PathId, body: schemas.ActivityUpdate, user: str = Depends(get_current_user)
) -> schemas.Activity:
    fields = body.model_dump(exclude_unset=True)
    with db.writing() as conn:
        _get(conn, activity_id)
        if fields:
            fields["updated_by"] = user
            conn.execute(update(activities).where(activities.c.id == activity_id).values(**fields))
        return schemas.Activity(**_get(conn, activity_id)._mapping)


@router.delete("/{activity_id}", status_code=204)
def delete_activity(activity_id: schemas.PathId) -> None:
    with db.writing() as conn:
        _get(conn, activity_id)
        conn.execute(delete(activities).where(activities.c.id == activity_id))
