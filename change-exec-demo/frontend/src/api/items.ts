import { client } from './client';
import type { ExecuteResult, ItemPayload, OperationItem } from '../types';

export const fetchItems = async () => (await client.get<OperationItem[]>('/items')).data;

export const createItem = async (payload: ItemPayload) =>
  (await client.post<OperationItem>('/items', payload)).data;

export const updateItem = async (id: number, payload: ItemPayload) =>
  (await client.put<OperationItem>(`/items/${id}`, payload)).data;

export const deleteItem = async (id: number) => client.delete(`/items/${id}`);

export const reorderItems = async (itemIds: number[]) =>
  client.put('/items/reorder', { item_ids: itemIds });

export const executeItem = async (id: number) =>
  (await client.post<ExecuteResult>(`/items/${id}/execute`)).data;

export const latestLog = async (id: number) =>
  (await client.get<ExecuteResult | null>(`/items/${id}/latest-log`)).data;
