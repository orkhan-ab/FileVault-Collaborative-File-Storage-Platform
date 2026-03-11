package com.filevault.group.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

@Data
@Document("groups")
public class Group {
    @Id
    private UUID id;

    private String name;
    private UUID ownerId;
    private String ownerName;
    private Set<UUID> memberIds = new HashSet<>();
    private Instant createdAt;
}
