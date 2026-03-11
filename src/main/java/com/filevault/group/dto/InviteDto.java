package com.filevault.group.dto;

import java.time.Instant;
import java.util.UUID;

public record InviteDto(
        UUID id,
        UUID groupId,
        String token,
        String url,
        Instant expiresAt,
        Integer maxUses,
        Integer remainingUses,
        boolean revoked
) {}
