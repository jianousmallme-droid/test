import { Descriptions, Tag, Typography } from 'antd';
import type { ExecuteResult } from '../types';

const { Paragraph, Text } = Typography;

const maskAppkey = (value: string) => {
  if (!value || value.length <= 4) return '******';
  return `${value.slice(0, 2)}******${value.slice(-2)}`;
};

export default function ExecuteResultPanel({ result }: { result: ExecuteResult | null }) {
  if (!result) {
    return <Text type="secondary">暂无执行结果</Text>;
  }

  const maskedHeaders = { ...result.request_headers };
  if (maskedHeaders.appkey) {
    maskedHeaders.appkey = maskAppkey(maskedHeaders.appkey);
  }

  return (
    <Descriptions bordered size="small" column={1}>
      <Descriptions.Item label="状态">
        <Tag color={result.run_status === 'success' ? 'green' : 'red'}>{result.run_status}</Tag>
      </Descriptions.Item>
      <Descriptions.Item label="开始时间">{result.started_at}</Descriptions.Item>
      <Descriptions.Item label="结束时间">{result.finished_at}</Descriptions.Item>
      <Descriptions.Item label="请求 URL">{result.request_url}</Descriptions.Item>
      <Descriptions.Item label="请求 Header">
        <Paragraph><pre>{JSON.stringify(maskedHeaders, null, 2)}</pre></Paragraph>
      </Descriptions.Item>
      <Descriptions.Item label="请求 Body">
        <Paragraph><pre>{JSON.stringify(result.request_body, null, 2)}</pre></Paragraph>
      </Descriptions.Item>
      <Descriptions.Item label="HTTP 状态码">{result.response_status ?? '-'}</Descriptions.Item>
      <Descriptions.Item label="响应 Body">
        <Paragraph><pre>{JSON.stringify(result.response_body, null, 2)}</pre></Paragraph>
      </Descriptions.Item>
      <Descriptions.Item label="错误信息">{result.error_message || '-'}</Descriptions.Item>
    </Descriptions>
  );
}
