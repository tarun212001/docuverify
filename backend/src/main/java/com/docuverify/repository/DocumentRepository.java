package com.docuverify.repository;
import com.docuverify.model.entity.Document;
import com.docuverify.model.enums.DocumentStatus;
import com.docuverify.model.enums.DocumentType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.UUID;

@Repository
public interface DocumentRepository extends JpaRepository<Document, UUID> {
    Page<Document> findByStatus(DocumentStatus status, Pageable pageable);
    Page<Document> findByDocumentType(DocumentType type, Pageable pageable);
    long countByStatus(DocumentStatus status);
    boolean existsByOriginalFilename(String originalFilename);
    java.util.Optional<Document> findTopByOriginalFilenameOrderByUploadedAtDesc(String originalFilename);
}
