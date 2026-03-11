package com.filevault.group.dto;

import java.time.Instant;
import java.util.UUID;

public record GroupDto(
        UUID id,
        String name,
        UUID ownerId,
        String ownerName,
        int memberCount,
        Instant createdAt
) {}
