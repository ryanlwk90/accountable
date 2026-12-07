from fastapi import APIRouter, Depends

from accountable.auth import get_current_user
from accountable.crm import rules

router = APIRouter(dependencies=[Depends(get_current_user)])


@router.get("/meta")
def meta():
    return {
        "stages": [
            {
                "key": stage,
                "name": rules.STAGE_NAMES[stage],
                "probability": rules.USUAL_PROBABILITY[stage],
                "open": stage in rules.OPEN_STAGES,
            }
            for stage in rules.STAGES
        ],
        "statuses": rules.CONTACT_STATUSES,
        "activity_types": rules.ACTIVITY_TYPES,
    }
