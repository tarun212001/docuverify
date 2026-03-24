import client from './client'
import type { Document, DashboardStats, ConfirmDocumentRequest, PageResponse, DocumentStatus } from '../types'

export const documentsApi = {
  upload:         (file: File) => {
                    const form = new FormData()
                    form.append('file', file)
                    return client.post<Document>('/v1/documents/upload', form)
                  },
  getById:        (id: string) => client.get<Document>(`/v1/documents/${id}`),
  list:           (status?: DocumentStatus, page = 0, size = 20) =>
                    client.get<PageResponse<Document>>('/v1/documents', { params: { status, page, size } }),
  confirm:        (id: string, body: ConfirmDocumentRequest) =>
                    client.patch<Document>(`/v1/documents/${id}/confirm`, body),
  reject:         (id: string) => client.patch<Document>(`/v1/documents/${id}/reject`),
  reactivate:     (id: string) => client.patch<Document>(`/v1/documents/${id}/reactivate`),
  delete:         (id: string) => client.delete(`/v1/documents/${id}`),
  checkDuplicate: (filename: string) => client.get<{ exists: boolean; document?: Document }>('/v1/documents/check-duplicate', { params: { filename } }),
  getStats:       () => client.get<DashboardStats>('/v1/documents/stats'),
}
