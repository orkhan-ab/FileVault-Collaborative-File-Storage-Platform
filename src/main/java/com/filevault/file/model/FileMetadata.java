package com.filevault.file.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.UUID;

@Data
@Document("files")
public class FileMetadata {
    @Id
    private UUID id;

    private String originalName;
    private String storageKey;
    private String contentType;
    private long size;
    private UUID ownerId;
    private String category;
    private Instant uploadedAt;

    private UUID groupId;

}
