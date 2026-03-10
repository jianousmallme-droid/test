# change-exec-demo

本项目是一个本地可运行的“变更操作步骤编辑与执行平台” Demo，包含：

- FastAPI + SQLAlchemy + SQLite 后端
- React + TypeScript + Vite + Ant Design 前端
- 前后端分离，支持拖拽排序、增删改查、执行接口、查看执行日志

## 项目结构

```text
change-exec-demo/
  backend/
  frontend/
```

## 后端启动

```bash
cd backend
pip install -r requirements.txt
python run.py
```

后端默认地址：`http://127.0.0.1:8000`

可用接口：

- `GET /api/health`
- `GET /api/items`
- `POST /api/items`
- `PUT /api/items/{id}`
- `DELETE /api/items/{id}`
- `PUT /api/items/reorder`
- `POST /api/items/{id}/execute`
- `GET /api/items/{id}/latest-log`
- `POST /api/mock/execute`（用于本地演示）

## 前端启动

```bash
cd frontend
npm install
npm run dev
```

前端默认地址：`http://127.0.0.1:5173`

## 使用说明

1. 启动后端，再启动前端。
2. 打开前端页面后可新增条目，默认执行 URL 可填：
   - `http://127.0.0.1:8000/api/mock/execute`
3. 可对条目执行：
   - 新增
   - 编辑
   - 删除
   - 拖拽排序
   - 启动执行并查看最近日志

## 数据存储

SQLite 数据库文件位于 `backend/change_exec_demo.db`（首次运行自动创建表）。
