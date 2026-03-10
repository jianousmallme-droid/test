from pydantic import BaseModel


class Settings(BaseModel):
    app_name: str = "Change Exec Demo API"
    api_prefix: str = "/api"
    database_url: str = "sqlite:///./change_exec_demo.db"
    request_timeout_seconds: int = 15
    cors_origins: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]


settings = Settings()
