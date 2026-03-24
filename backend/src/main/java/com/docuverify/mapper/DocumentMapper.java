package com.docuverify.mapper;

import com.docuverify.dto.response.DocumentResponse;
import com.docuverify.model.entity.Document;
import org.springframework.stereotype.Component;

@Component
public class DocumentMapper {
    public DocumentResponse toResponse(Document document) {
        if (document == null) return null;
        DocumentResponse r = new DocumentResponse();
        r.setId(document.getId());
        r.setOriginalFilename(document.getOriginalFilename());
        r.setImageUrl(document.getImageUrl());
        r.setContentType(document.getContentType());
        r.setDocumentType(document.getDocumentType());
        r.setStatus(document.getStatus());
        r.setAiExtractedFields(document.getAiExtractedFields());
        r.setConfirmedFields(document.getConfirmedFields());
        r.setConfidenceScore(document.getConfidenceScore());
        r.setFailureReason(document.getFailureReason());
        r.setUploadedAt(document.getUploadedAt());
        r.setProcessedAt(document.getProcessedAt());
        r.setConfirmedAt(document.getConfirmedAt());
        return r;
    }
}
