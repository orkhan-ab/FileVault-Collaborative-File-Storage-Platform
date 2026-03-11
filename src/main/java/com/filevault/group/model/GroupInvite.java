package com.filevault.group.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.UUID;

@Data
@Document("group_invites")
public class GroupInvite {
    @Id
    private UUID id;

    private UUID groupId;
    private String token;
    private UUID createdBy;

    private Instant createdAt;
    private Instant expiresAt;
    private Integer maxUses;
    private int usedCount;

    private boolean revoked;
}
