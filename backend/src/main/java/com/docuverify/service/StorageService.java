package com.docuverify.service;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import java.util.UUID;

@Service @Slf4j @RequiredArgsConstructor
public class StorageService {
    private final S3Client s3Client;
    @Value("${aws.s3.bucket-name}") private String bucketName;

    public String uploadFile(MultipartFile file) throws Exception {
        String key = "documents/" + UUID.randomUUID() + "/" + file.getOriginalFilename();
        s3Client.putObject(
            PutObjectRequest.builder().bucket(bucketName).key(key).contentType(file.getContentType()).build(),
            RequestBody.fromBytes(file.getBytes())
        );
        return key;
    }
}
