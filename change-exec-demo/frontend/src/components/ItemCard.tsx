import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Button, Card, Space, Tag, Typography } from 'antd';
import type { ExecuteResult, OperationItem } from '../types';
import ExecuteResultPanel from './ExecuteResultPanel';

const { Text } = Typography;

interface Props {
  item: OperationItem;
  expanded: boolean;
  loading: boolean;
  result: ExecuteResult | null;
  onExecute: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onToggleExpand: () => void;
}

export default function ItemCard({ item, expanded, loading, result, onExecute, onEdit, onDelete, onToggleExpand }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    marginBottom: 16,
  };

  return (
    <div ref={setNodeRef} style={style}>
      <Card
        title={<span {...attributes} {...listeners} style={{ cursor: 'grab' }}>#{item.sort_order} {item.operator_name}</span>}
        extra={
          <Space>
            <Button type="primary" loading={loading} onClick={onExecute}>启动</Button>
            <Button onClick={onEdit}>编辑</Button>
            <Button danger onClick={onDelete}>删除</Button>
            <Button onClick={onToggleExpand}>{expanded ? '收起结果' : '展开结果'}</Button>
          </Space>
        }
      >
        <Space direction="vertical" size={4}>
          <Text>接口说明：{item.description}</Text>
          <Text>执行接口 URL：{item.execute_url}</Text>
          <Text>执行步骤 ID：{item.step_id}</Text>
          <Text>工单编号：{item.ticket_no}</Text>
          <Text>OA号：{item.oa_no}</Text>
          <Text>
            最近执行状态：
            {item.last_run_status ? (
              <Tag color={item.last_run_status === 'success' ? 'green' : 'red'}>{item.last_run_status}</Tag>
            ) : (
              <Tag>暂无</Tag>
            )}
          </Text>
          <Text>最近执行时间：{item.last_run_time || '-'}</Text>
        </Space>
        {expanded && (
          <div style={{ marginTop: 16 }}>
            <ExecuteResultPanel result={result} />
          </div>
        )}
      </Card>
    </div>
  );
}
