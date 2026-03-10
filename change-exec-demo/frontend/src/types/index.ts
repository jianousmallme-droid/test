export interface OperationItem {
  id: number;
  operator_name: string;
  execute_url: string;
  description: string;
  step_id: string;
  ticket_no: string;
  oa_no: string;
  appid: string;
  appkey: string;
  sort_order: number;
  last_run_status?: string | null;
  last_run_time?: string | null;
  created_at: string;
  updated_at: string;
}

export interface ItemPayload {
  operator_name: string;
  execute_url: string;
  description: string;
  step_id: string;
  ticket_no: string;
  oa_no: string;
  appid: string;
  appkey: string;
}

export interface ExecuteResult {
  run_status: 'success' | 'failed';
  started_at: string;
  finished_at: string;
  request_url: string;
  request_headers: Record<string, string>;
  request_body: Record<string, unknown>;
  response_status?: number | null;
  response_body?: unknown;
  error_message?: string | null;
}
