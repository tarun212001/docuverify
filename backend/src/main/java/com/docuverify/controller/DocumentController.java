package com.docuverify.controller;

import com.docuverify.dto.request.ConfirmDocumentRequest;
import com.docuverify.dto.response.DashboardStatsResponse;
import com.docuverify.dto.response.DocumentResponse;
import com.docuverify.model.enums.DocumentStatus;
import com.docuverify.service.DocumentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/v1/documents")
@RequiredArgsConstructor
@Tag(name = "Documents")
@CrossOrigin(origins = "http://localhost:5173")
public class DocumentController {

    private final DocumentService documentService;

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload and process a document")
    public ResponseEntity<DocumentResponse> upload(@RequestPart("file") MultipartFile file) throws Exception {
        return ResponseEntity.ok(documentService.ingestDocument(file));
    }

    @GetMapping("/{id}")
    public ResponseEntity<DocumentResponse> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(documentService.getDocument(id));
    }

    @GetMapping
    public ResponseEntity<Page<DocumentResponse>> list(
            @RequestParam(required = false) DocumentStatus status, Pageable pageable) {
        return ResponseEntity.ok(documentService.getDocuments(status, pageable));
    }

    @PatchMapping("/{id}/confirm")
    public ResponseEntity<DocumentResponse> confirm(
            @PathVariable UUID id, @Valid @RequestBody ConfirmDocumentRequest request) {
        return ResponseEntity.ok(documentService.confirmDocument(id, request));
    }

    @PatchMapping("/{id}/reject")
    public ResponseEntity<DocumentResponse> reject(@PathVariable UUID id) {
        return ResponseEntity.ok(documentService.rejectDocument(id));
    }

    @PatchMapping("/{id}/reactivate")
    public ResponseEntity<DocumentResponse> reactivate(@PathVariable UUID id) {
        return ResponseEntity.ok(documentService.reactivateDocument(id));
    }

    @GetMapping("/check-duplicate")
    public ResponseEntity<Map<String, Object>> checkDuplicate(@RequestParam String filename) {
        var existing = documentService.findByFilename(filename);
        if (existing.isEmpty()) {
            return ResponseEntity.ok(Map.of("exists", false));
        }
        var doc = existing.get();
        return ResponseEntity.ok(Map.of(
            "exists", true,
            "status", doc.getStatus().name(),
            "id", doc.getId().toString()
        ));
    }

    @GetMapping("/stats")
    public ResponseEntity<DashboardStatsResponse> stats() {
        return ResponseEntity.ok(documentService.getDashboardStats());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDocument(@PathVariable UUID id) {
    documentService.deleteDocument(id);
    return ResponseEntity.noContent().build();
}
}
