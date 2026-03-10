from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.operation_item import OperationItem
from app.schemas.item import ItemCreate, ItemUpdate


def list_items(db: Session) -> list[OperationItem]:
    return db.query(OperationItem).order_by(OperationItem.sort_order.asc(), OperationItem.id.asc()).all()


def create_item(db: Session, payload: ItemCreate) -> OperationItem:
    max_sort = db.scalar(select(func.max(OperationItem.sort_order)))
    item = OperationItem(**payload.model_dump(), sort_order=(max_sort or 0) + 1)
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


def get_item(db: Session, item_id: int) -> OperationItem | None:
    return db.get(OperationItem, item_id)


def update_item(db: Session, item: OperationItem, payload: ItemUpdate) -> OperationItem:
    for k, v in payload.model_dump().items():
        setattr(item, k, v)
    db.commit()
    db.refresh(item)
    return item


def delete_item(db: Session, item: OperationItem) -> None:
    db.delete(item)
    db.commit()


def reorder_items(db: Session, item_ids: list[int]) -> None:
    items = db.query(OperationItem).filter(OperationItem.id.in_(item_ids)).all()
    if len(items) != len(item_ids):
        raise ValueError("One or more item IDs are invalid")

    rank_map = {item_id: idx + 1 for idx, item_id in enumerate(item_ids)}
    for item in items:
        item.sort_order = rank_map[item.id]
    db.commit()
