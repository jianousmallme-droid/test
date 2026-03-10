import { Form, Input, Modal } from 'antd';
import { useEffect } from 'react';
import type { ItemPayload, OperationItem } from '../types';

interface Props {
  open: boolean;
  initial?: OperationItem | null;
  onCancel: () => void;
  onSubmit: (values: ItemPayload) => Promise<void>;
}

export default function ItemFormModal({ open, initial, onCancel, onSubmit }: Props) {
  const [form] = Form.useForm<ItemPayload>();

  useEffect(() => {
    if (open) {
      form.setFieldsValue(
        initial ?? {
          operator_name: '',
          execute_url: 'http://127.0.0.1:8000/api/mock/execute',
          description: '',
          step_id: '',
          ticket_no: '',
          oa_no: '',
          appid: '',
          appkey: '',
        },
      );
    }
  }, [open, initial, form]);

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      onOk={async () => {
        const values = await form.validateFields();
        await onSubmit(values);
        form.resetFields();
      }}
      destroyOnClose
      title={initial ? '编辑条目' : '新增条目'}
      okText="保存"
      cancelText="取消"
    >
      <Form layout="vertical" form={form}>
        <Form.Item name="operator_name" label="操作人姓名" rules={[{ required: true }]}>
          <Input />
        </Form.Item>
        <Form.Item name="description" label="接口说明" rules={[{ required: true }]}>
          <Input />
        </Form.Item>
        <Form.Item
          name="execute_url"
          label="执行接口 URL"
          rules={[{ required: true }, { type: 'url', message: '请输入合法 URL' }]}
        >
          <Input />
        </Form.Item>
        <Form.Item name="step_id" label="执行步骤 ID" rules={[{ required: true }]}>
          <Input />
        </Form.Item>
        <Form.Item name="ticket_no" label="工单编号" rules={[{ required: true }]}>
          <Input />
        </Form.Item>
        <Form.Item name="oa_no" label="OA号" rules={[{ required: true }]}>
          <Input />
        </Form.Item>
        <Form.Item name="appid" label="appid" rules={[{ required: true }]}>
          <Input />
        </Form.Item>
        <Form.Item name="appkey" label="appkey" rules={[{ required: true }]}>
          <Input.Password />
        </Form.Item>
      </Form>
    </Modal>
  );
}
