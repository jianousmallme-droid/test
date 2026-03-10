from datetime import datetime
import json

import httpx
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.execution_log import ExecutionLog
from app.models.operation_item import OperationItem


def _build_payload(item: OperationItem) -> tuple[dict, dict]:
    headers = {
        "appid": item.appid,
        "appkey": item.appkey,
        "Content-Type": "application/json",
    }
    body = {
        "step_id": item.step_id,
        "ticket_no": item.ticket_no,
        "oa_no": item.oa_no,
    }
    return headers, body


def execute_item(db: Session, item: OperationItem) -> ExecutionLog:
    headers, body = _build_payload(item)
    started_at = datetime.utcnow()
    run_status = "success"
    response_status = None
    response_body = None
    error_message = None

    try:
        response = httpx.post(
            item.execute_url,
            headers=headers,
            json=body,
            timeout=settings.request_timeout_seconds,
        )
        response_status = response.status_code
        response_body = response.text
        if response.is_error:
            run_status = "failed"
            error_message = f"HTTP request returned status {response.status_code}"
    except httpx.TimeoutException:
        run_status = "failed"
        error_message = f"Request timed out after {settings.request_timeout_seconds}s"
    except httpx.HTTPError as exc:
        run_status = "failed"
        error_message = f"HTTP error: {exc}"
    except Exception as exc:  # noqa: BLE001
        run_status = "failed"
        error_message = f"Unexpected error: {exc}"

    finished_at = datetime.utcnow()

    log = ExecutionLog(
        item_id=item.id,
        request_url=item.execute_url,
        request_headers=headers,
        request_body=body,
        response_status=response_status,
        response_body=response_body,
        run_status=run_status,
        error_message=error_message,
        started_at=started_at,
        finished_at=finished_at,
    )
    db.add(log)

    item.last_run_status = run_status
    item.last_run_time = finished_at

    db.commit()
    db.refresh(log)
    return log


def latest_log(db: Session, item_id: int) -> ExecutionLog | None:
    return (
        db.query(ExecutionLog)
        .filter(ExecutionLog.item_id == item_id)
        .order_by(ExecutionLog.started_at.desc())
        .first()
    )


def serialize_log(log: ExecutionLog) -> dict:
    return {
        "run_status": log.run_status,
        "started_at": log.started_at,
        "finished_at": log.finished_at,
        "request_url": log.request_url,
        "request_headers": log.request_headers,
        "request_body": log.request_body,
        "response_status": log.response_status,
        "response_body": _json_or_text(log.response_body),
        "error_message": log.error_message,
    }


def _json_or_text(text: str | None):
    if text is None:
        return None
    try:
        return json.loads(text)
    except (json.JSONDecodeError, TypeError):
        return text
