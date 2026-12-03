import axios from 'axios';
import { ApiService } from './api';
import { config } from '../config';

const baseUrl = `${config.apiBaseUrl}/api/v1/operations`;

export async function operation<T>(path: string, signal?: AbortSignal): Promise<T> {
  const { data } = await axios.get<T>(baseUrl + path, { headers: ApiService.getAuthHeaders(), signal });
  return data;
}

export async function command<T>(path: string, payload?: object): Promise<T> {
  const { data } = await axios.post<T>(baseUrl + path, payload ?? {}, { headers: ApiService.getAuthHeaders() });
  return data;
}

export async function closingCsv(period: string) {
  const response = await axios.get<Blob>(`${baseUrl}/closing/${period}/csv`, {
    headers: ApiService.getAuthHeaders(), responseType: 'blob',
  });
  const url = URL.createObjectURL(response.data);
  const link = document.createElement('a');
  link.href = url;
  link.download = `cierre-${period}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1_000);
}

export function operationError(error: unknown) {
  if (axios.isAxiosError(error) && typeof error.response?.data?.message === 'string') {
    return error.response.data.message as string;
  }
  return 'No se pudo completar la operación. Vuelve a intentarlo.';
}

export const soles = (cents: number) => new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(cents / 100);
export const localDateTime = (date: string) => new Intl.DateTimeFormat('es-PE', {
  timeZone: 'America/Lima', dateStyle: 'short', timeStyle: 'medium',
}).format(new Date(date));
