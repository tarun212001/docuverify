package com.docuverify.ai;

import com.docuverify.model.enums.DocumentType;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import java.util.Base64;

@Service
@Slf4j
@RequiredArgsConstructor
public class AiService {

    private final WebClient aiWebClient;
    private final ObjectMapper objectMapper;

    @Value("${ai.api.model}")
    private String model;

    @Value("${ai.api.max-tokens}")
    private int maxTokens;

    public DocumentType classifyDocument(byte[] fileBytes, String contentType) {
        log.info("Classifying document, contentType={}, size={}", contentType, fileBytes.length);
        try {
            ObjectNode body = buildRequestBody(fileBytes, contentType, buildClassificationPrompt());
            String responseText = aiWebClient.post()
                .uri("/messages")
                .bodyValue(body)
                .retrieve()
                .bodyToMono(ObjectNode.class)
                .map(this::extractText)
                .block();
            String rawType = responseText == null ? "UNKNOWN" : responseText.trim().toUpperCase();
            log.info("AI classified document as: {}", rawType);
            return DocumentType.valueOf(rawType);
        } catch (WebClientResponseException e) {
            log.error("Classification failed status={} BODY={}", e.getStatusCode(), e.getResponseBodyAsString());
            return DocumentType.UNKNOWN;
        } catch (IllegalArgumentException e) {
            log.warn("AI returned unrecognised type, defaulting to UNKNOWN");
            return DocumentType.UNKNOWN;
        } catch (Exception e) {
            log.error("Classification failed: {}", e.getMessage());
            return DocumentType.UNKNOWN;
        }
    }

    public String extractFields(byte[] fileBytes, String contentType, DocumentType documentType) {
        log.info("Extracting fields for: {}", documentType);
        if (documentType == DocumentType.UNKNOWN) return "{}";
        try {
            String schema = SchemaLoader.loadSchema(documentType);
            ObjectNode body = buildRequestBody(fileBytes, contentType, buildExtractionPrompt(documentType, schema));
            String responseText = aiWebClient.post()
                .uri("/messages")
                .bodyValue(body)
                .retrieve()
                .bodyToMono(ObjectNode.class)
                .map(this::extractText)
                .block();
            if (responseText == null) return "{}";
            String cleaned = responseText.trim();
            if (cleaned.startsWith("```")) {
                cleaned = cleaned.replaceAll("(?s)```[a-z]*\\n?", "").replace("```", "").trim();
            }
            objectMapper.readTree(cleaned);
            return cleaned;
        } catch (WebClientResponseException e) {
            log.error("Extraction failed status={} BODY={}", e.getStatusCode(), e.getResponseBodyAsString());
            return "{}";
        } catch (Exception e) {
            log.error("Extraction failed: {}", e.getMessage());
            return "{}";
        }
    }

    private boolean isPdf(String contentType) {
        return contentType != null && contentType.equalsIgnoreCase("application/pdf");
    }

    private ObjectNode buildRequestBody(byte[] fileBytes, String contentType, String prompt) {
        String base64Data = Base64.getEncoder().encodeToString(fileBytes);
        ObjectNode body = objectMapper.createObjectNode();
        body.put("model", model);
        body.put("max_tokens", maxTokens);
        ArrayNode messages = body.putArray("messages");
        ObjectNode message = messages.addObject();
        message.put("role", "user");
        ArrayNode content = message.putArray("content");

        if (isPdf(contentType)) {
            ObjectNode docBlock = content.addObject();
            docBlock.put("type", "document");
            ObjectNode source = docBlock.putObject("source");
            source.put("type", "base64");
            source.put("media_type", "application/pdf");
            source.put("data", base64Data);
        } else {
            ObjectNode imageBlock = content.addObject();
            imageBlock.put("type", "image");
            ObjectNode source = imageBlock.putObject("source");
            source.put("type", "base64");
            source.put("media_type", contentType);
            source.put("data", base64Data);
        }

        ObjectNode textBlock = content.addObject();
        textBlock.put("type", "text");
        textBlock.put("text", prompt);
        return body;
    }

    private String extractText(ObjectNode response) {
        return response.path("content").path(0).path("text").asText(null);
    }

    private String buildClassificationPrompt() {
        return """
            Analyze this document and classify it into exactly one of these types:
            DRIVERS_LICENSE, PASSPORT, STUDENT_ID, POWER_OF_ATTORNEY

            Rules:
            - Respond with ONLY the type name, nothing else.
            - No punctuation, no explanation, no extra words.
            - If you cannot determine the type, respond with: UNKNOWN
            """;
    }

    private String buildExtractionPrompt(DocumentType type, String schema) {
        return """
            This is a %s document. Extract all visible fields and return a JSON object
            strictly conforming to this schema:
            %s

            Rules:
            - Use null for any field not visible or not applicable.
            - Do not invent or guess values.
            - Return ONLY the JSON object — no markdown fences, no explanation.
            """.formatted(type.name(), schema);
    }
}
