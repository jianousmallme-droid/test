from datetime import datetime

from pydantic import BaseModel, HttpUrl


class ItemBase(BaseModel):
    operator_name: str
    execute_url: HttpUrl
    description: str
    step_id: str
    ticket_no: str
    oa_no: str
    appid: str
    appkey: str


class ItemCreate(ItemBase):
    pass


class ItemUpdate(ItemBase):
    pass


class ItemRead(ItemBase):
    id: int
    sort_order: int
    last_run_status: str | None = None
    last_run_time: datetime | None = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ReorderRequest(BaseModel):
    item_ids: list[int]
