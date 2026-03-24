package com.docuverify.model.entity;

import com.docuverify.model.enums.DocumentStatus;
import com.docuverify.model.enums.DocumentType;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "documents")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Document {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    @Column(nullable = false) private String originalFilename;
    @Column(nullable = false) private String imageUrl;
    @Column(nullable = false) private String contentType;
    @Enumerated(EnumType.STRING) @Column(nullable = false) private DocumentType documentType;
    @Enumerated(EnumType.STRING) @Column(nullable = false) private DocumentStatus status;
    @JdbcTypeCode(SqlTypes.JSON) @Column(columnDefinition = "jsonb") private String aiExtractedFields;
    @JdbcTypeCode(SqlTypes.JSON) @Column(columnDefinition = "jsonb") private String confirmedFields;
    @JdbcTypeCode(SqlTypes.JSON) @Column(columnDefinition = "jsonb") private String correctionsDelta;
    private Double confidenceScore;
    private String failureReason;
    @Column(nullable = false, updatable = false) private LocalDateTime uploadedAt;
    private LocalDateTime processedAt;
    private LocalDateTime confirmedAt;
    @PrePersist protected void onCreate() {
        uploadedAt = LocalDateTime.now();
        if (status == null) status = DocumentStatus.PENDING;
    }
}
