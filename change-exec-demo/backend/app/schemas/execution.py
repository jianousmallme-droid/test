from datetime import datetime

from pydantic import BaseModel


class ExecutionLogRead(BaseModel):
    id: int
    item_id: int
    request_url: str
    request_headers: dict
    request_body: dict
    response_status: int | None
    response_body: str | None
    run_status: str
    error_message: str | None
    started_at: datetime
    finished_at: datetime

    class Config:
        from_attributes = True


class ExecuteResponse(BaseModel):
    run_status: str
    started_at: datetime
    finished_at: datetime
    request_url: str
    request_headers: dict
    request_body: dict
    response_status: int | None
    response_body: str | None
    error_message: str | None
