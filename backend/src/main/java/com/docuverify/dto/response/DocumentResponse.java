package com.docuverify.dto.response;

import com.docuverify.model.enums.DocumentStatus;
import com.docuverify.model.enums.DocumentType;
import com.fasterxml.jackson.annotation.JsonRawValue;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
public class DocumentResponse {
    private UUID id;
    private String originalFilename;
    private String imageUrl;
    private String contentType;
    private DocumentType documentType;
    private DocumentStatus status;

    @JsonRawValue
    private String aiExtractedFields;

    @JsonRawValue
    private String confirmedFields;

    private Double confidenceScore;
    private String failureReason;
    private LocalDateTime uploadedAt;
    private LocalDateTime processedAt;
    private LocalDateTime confirmedAt;
}