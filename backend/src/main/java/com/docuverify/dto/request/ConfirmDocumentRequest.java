package com.docuverify.dto.request;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.util.Map;

@Data
public class ConfirmDocumentRequest {
    @NotNull private Map<String, Object> confirmedFields;
    private Map<String, Object> corrections;
}
