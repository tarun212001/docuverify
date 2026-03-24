export type DocumentType = 'DRIVERS_LICENSE' | 'PASSPORT' | 'STUDENT_ID' | 'POWER_OF_ATTORNEY' | 'UNKNOWN'
export type DocumentStatus = 'PENDING' | 'PROCESSING' | 'PENDING_REVIEW' | 'CONFIRMED' | 'REJECTED' | 'FAILED'

export interface Document {
  id: string
  originalFilename: string
  imageUrl: string
  documentType: DocumentType
  status: DocumentStatus
  aiExtractedFields: Record<string, unknown> | null
  confirmedFields: Record<string, unknown> | null
  correctionsDelta: Record<string, unknown> | null
  confidenceScore: number | null
  failureReason: string | null
  uploadedAt: string
  processedAt: string | null
  confirmedAt: string | null
}

export interface DashboardStats {
  totalDocuments: number
  pendingReview: number
  confirmed: number
  rejected: number
  failed: number
  processing: number
}

export interface ConfirmDocumentRequest {
  confirmedFields: Record<string, unknown>
  corrections?: Record<string, unknown>
}

export interface PageResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  size: number
  number: number
}
