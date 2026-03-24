package com.docuverify.service;

import com.docuverify.ai.AiService;
import com.docuverify.dto.request.ConfirmDocumentRequest;
import com.docuverify.dto.response.DashboardStatsResponse;
import com.docuverify.dto.response.DocumentResponse;
import com.docuverify.exception.DocumentNotFoundException;
import com.docuverify.mapper.DocumentMapper;
import com.docuverify.model.entity.Document;
import com.docuverify.model.enums.DocumentStatus;
import com.docuverify.model.enums.DocumentType;
import com.docuverify.repository.DocumentRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@Slf4j
@RequiredArgsConstructor
public class DocumentService {

    private final DocumentRepository documentRepository;
    private final StorageService storageService;
    private final AiService aiService;
    private final DocumentMapper documentMapper;
    private final ObjectMapper objectMapper;

    @Transactional
    public DocumentResponse ingestDocument(MultipartFile file) throws Exception {
        log.info("Ingesting document: {}", file.getOriginalFilename());
        String contentType = normalizeContentType(file.getContentType());
        log.info("Content type: raw={} normalized={}", file.getContentType(), contentType);

        String imageUrl = storageService.uploadFile(file);

        Document document = Document.builder()
                .originalFilename(file.getOriginalFilename())
                .imageUrl(imageUrl)
                .contentType(contentType)
                .status(DocumentStatus.PROCESSING)
                .documentType(DocumentType.UNKNOWN)
                .aiExtractedFields("{}")
                .build();
        document = documentRepository.save(document);

        try {
            byte[] fileBytes = file.getBytes();
            DocumentType detectedType = aiService.classifyDocument(fileBytes, contentType);
            String extractedJson = aiService.extractFields(fileBytes, contentType, detectedType);
            if (extractedJson == null || extractedJson.isBlank()) extractedJson = "{}";
            document.setDocumentType(detectedType);
            document.setAiExtractedFields(extractedJson);
            document.setStatus(DocumentStatus.PENDING_REVIEW);
            document.setProcessedAt(LocalDateTime.now());
        } catch (Exception e) {
            log.error("AI processing failed for document {}", document.getId(), e);
            document.setStatus(DocumentStatus.FAILED);
            document.setFailureReason(e.getMessage());
        }

        return documentMapper.toResponse(documentRepository.save(document));
    }

    @Transactional
    public DocumentResponse confirmDocument(UUID id, ConfirmDocumentRequest request) {
        Document document = findDocumentOrThrow(id);
        String confirmedJson = "{}";
        try {
            confirmedJson = objectMapper.writeValueAsString(request.getConfirmedFields());
        } catch (Exception e) {
            log.warn("Failed to serialize confirmedFields: {}", e.getMessage());
        }
        document.setConfirmedFields(confirmedJson);
        document.setStatus(DocumentStatus.CONFIRMED);
        document.setConfirmedAt(LocalDateTime.now());
        return documentMapper.toResponse(documentRepository.save(document));
    }

    @Transactional
    public DocumentResponse rejectDocument(UUID id) {
        Document document = findDocumentOrThrow(id);
        document.setStatus(DocumentStatus.REJECTED);
        return documentMapper.toResponse(documentRepository.save(document));
    }

    @Transactional
    public DocumentResponse reactivateDocument(UUID id) {
        Document document = findDocumentOrThrow(id);
        document.setStatus(DocumentStatus.PENDING_REVIEW);
        return documentMapper.toResponse(documentRepository.save(document));
    }

    @Transactional
    public void deleteDocument(UUID id) {
        findDocumentOrThrow(id);
        documentRepository.deleteById(id);
        log.info("Deleted document {}", id);
    }

    public DocumentResponse getDocument(UUID id) {
        return documentMapper.toResponse(findDocumentOrThrow(id));
    }

    public Page<DocumentResponse> getDocuments(DocumentStatus status, Pageable pageable) {
        Page<Document> page = (status != null)
                ? documentRepository.findByStatus(status, pageable)
                : documentRepository.findAll(pageable);
        return page.map(documentMapper::toResponse);
    }

    public DashboardStatsResponse getDashboardStats() {
        return DashboardStatsResponse.builder()
                .totalDocuments(documentRepository.count())
                .pendingReview(documentRepository.countByStatus(DocumentStatus.PENDING_REVIEW))
                .confirmed(documentRepository.countByStatus(DocumentStatus.CONFIRMED))
                .rejected(documentRepository.countByStatus(DocumentStatus.REJECTED))
                .failed(documentRepository.countByStatus(DocumentStatus.FAILED))
                .processing(documentRepository.countByStatus(DocumentStatus.PROCESSING))
                .build();
    }

    public boolean existsByFilename(String filename) {
        return documentRepository.existsByOriginalFilename(filename);
    }

    public java.util.Optional<Document> findByFilename(String filename) {
        return documentRepository.findTopByOriginalFilenameOrderByUploadedAtDesc(filename);
    }

    private Document findDocumentOrThrow(UUID id) {
        return documentRepository.findById(id)
                .orElseThrow(() -> new DocumentNotFoundException("Document not found: " + id));
    }

    private String normalizeContentType(String contentType) {
        if (contentType == null) return "image/jpeg";
        return switch (contentType.toLowerCase()) {
            case "image/jpg" -> "image/jpeg";
            case "image/jpeg", "image/png", "image/gif", "image/webp" -> contentType.toLowerCase();
            case "application/pdf" -> "application/pdf";
            default -> "image/jpeg";
        };
    }
}
