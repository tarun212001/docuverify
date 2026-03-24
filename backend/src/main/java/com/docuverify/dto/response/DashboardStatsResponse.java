package com.docuverify.dto.response;
import lombok.Builder;
import lombok.Data;

@Data @Builder
public class DashboardStatsResponse {
    private long totalDocuments;
    private long pendingReview;
    private long confirmed;
    private long rejected;
    private long failed;
    private long processing;
}
