import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { SortableContext, arrayMove, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Button, Layout, Typography, message } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { createItem, deleteItem, executeItem, fetchItems, latestLog, reorderItems, updateItem } from '../api/items';
import ItemCard from '../components/ItemCard';
import ItemFormModal from '../components/ItemFormModal';
import type { ExecuteResult, ItemPayload, OperationItem } from '../types';

const { Content } = Layout;
const { Title } = Typography;

export default function HomePage() {
  const [items, setItems] = useState<OperationItem[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<OperationItem | null>(null);
  const [executingId, setExecutingId] = useState<number | null>(null);
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  const [results, setResults] = useState<Record<number, ExecuteResult | null>>({});

  const sensors = useSensors(useSensor(PointerSensor));

  const loadItems = async () => {
    const data = await fetchItems();
    setItems(data);
  };

  useEffect(() => {
    loadItems().catch(() => message.error('加载条目失败'));
  }, []);

  const openCreate = () => {
    setEditingItem(null);
    setModalOpen(true);
  };

  const onSubmit = async (values: ItemPayload) => {
    if (editingItem) {
      await updateItem(editingItem.id, values);
      message.success('更新成功');
    } else {
      await createItem(values);
      message.success('新增成功');
    }
    setModalOpen(false);
    setEditingItem(null);
    await loadItems();
  };

  const handleDelete = async (id: number) => {
    await deleteItem(id);
    message.success('删除成功');
    await loadItems();
  };

  const handleExecute = async (id: number) => {
    setExecutingId(id);
    try {
      const result = await executeItem(id);
      setResults((prev) => ({ ...prev, [id]: result }));
      setExpanded((prev) => ({ ...prev, [id]: true }));
      message.success('执行完成');
      await loadItems();
    } catch {
      message.error('执行失败');
    } finally {
      setExecutingId(null);
    }
  };

  const toggleExpand = async (id: number) => {
    const next = !expanded[id];
    setExpanded((prev) => ({ ...prev, [id]: next }));
    if (next && !results[id]) {
      const log = await latestLog(id);
      setResults((prev) => ({ ...prev, [id]: log }));
    }
  };

  const ids = useMemo(() => items.map((it) => it.id), [items]);

  const onDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = items.findIndex((i) => i.id === active.id);
    const newIndex = items.findIndex((i) => i.id === over.id);
    const newItems = arrayMove(items, oldIndex, newIndex);
    setItems(newItems);
    await reorderItems(newItems.map((i) => i.id));
    await loadItems();
  };

  return (
    <Layout style={{ minHeight: '100vh', background: '#f5f7fa' }}>
      <Content style={{ maxWidth: 1200, margin: '0 auto', padding: 24, width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <Title level={2} style={{ margin: 0 }}>变更操作步骤编辑与执行平台</Title>
          <Button type="primary" onClick={openCreate}>新增条目</Button>
        </div>

        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={ids} strategy={verticalListSortingStrategy}>
            {items.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                expanded={!!expanded[item.id]}
                loading={executingId === item.id}
                result={results[item.id] ?? null}
                onExecute={() => handleExecute(item.id)}
                onEdit={() => {
                  setEditingItem(item);
                  setModalOpen(true);
                }}
                onDelete={() => handleDelete(item.id).catch(() => message.error('删除失败'))}
                onToggleExpand={() => toggleExpand(item.id).catch(() => message.error('获取日志失败'))}
              />
            ))}
          </SortableContext>
        </DndContext>

        <ItemFormModal
          open={modalOpen}
          initial={editingItem}
          onCancel={() => {
            setModalOpen(false);
            setEditingItem(null);
          }}
          onSubmit={onSubmit}
        />
      </Content>
    </Layout>
  );
}
