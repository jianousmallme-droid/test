from fastapi import APIRouter, Depends, Header, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.execution import ExecuteResponse, ExecutionLogRead
from app.schemas.item import ItemCreate, ItemRead, ItemUpdate, ReorderRequest
from app.services.execution_service import execute_item, latest_log, serialize_log
from app.services.item_service import (
    create_item,
    delete_item,
    get_item,
    list_items,
    reorder_items,
    update_item,
)

router = APIRouter(prefix="/items", tags=["items"])
mock_router = APIRouter(prefix="/mock", tags=["mock"])


@router.get("", response_model=list[ItemRead])
def get_items(db: Session = Depends(get_db)):
    return list_items(db)


@router.post("", response_model=ItemRead)
def create_new_item(payload: ItemCreate, db: Session = Depends(get_db)):
    return create_item(db, payload)


@router.put("/{item_id}", response_model=ItemRead)
def update_existing_item(item_id: int, payload: ItemUpdate, db: Session = Depends(get_db)):
    item = get_item(db, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    return update_item(db, item, payload)


@router.delete("/{item_id}")
def remove_item(item_id: int, db: Session = Depends(get_db)):
    item = get_item(db, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    delete_item(db, item)
    return {"message": "deleted"}


@router.put("/reorder")
def reorder(payload: ReorderRequest, db: Session = Depends(get_db)):
    try:
        reorder_items(db, payload.item_ids)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return {"message": "reordered"}


@router.post("/{item_id}/execute", response_model=ExecuteResponse)
def execute(item_id: int, db: Session = Depends(get_db)):
    item = get_item(db, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    log = execute_item(db, item)
    return serialize_log(log)


@router.get("/{item_id}/latest-log", response_model=ExecutionLogRead | None)
def get_latest_log(item_id: int, db: Session = Depends(get_db)):
    item = get_item(db, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    return latest_log(db, item_id)


@mock_router.post("/execute")
def mock_execute(
    appid: str | None = Header(default=None),
    appkey: str | None = Header(default=None),
    payload: dict | None = None,
):
    return {
        "code": 0,
        "message": "mock execute success",
        "received_headers": {
            "appid": appid,
            "appkey": appkey,
        },
        "received_body": payload or {},
    }
