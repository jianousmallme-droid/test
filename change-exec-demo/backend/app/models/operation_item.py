from datetime import datetime

from sqlalchemy import DateTime, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class OperationItem(Base):
    __tablename__ = "operation_items"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    operator_name: Mapped[str] = mapped_column(String(100), nullable=False)
    execute_url: Mapped[str] = mapped_column(String(500), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    step_id: Mapped[str] = mapped_column(String(100), nullable=False)
    ticket_no: Mapped[str] = mapped_column(String(100), nullable=False)
    oa_no: Mapped[str] = mapped_column(String(100), nullable=False)
    appid: Mapped[str] = mapped_column(String(100), nullable=False)
    appkey: Mapped[str] = mapped_column(String(255), nullable=False)
    sort_order: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    last_run_status: Mapped[str | None] = mapped_column(String(20), nullable=True)
    last_run_time: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False,
    )

    execution_logs = relationship("ExecutionLog", back_populates="item", cascade="all, delete-orphan")
