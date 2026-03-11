package com.filevault.group.service;

import com.filevault.config.Exc;
import com.filevault.group.dto.GroupDto;
import com.filevault.group.dto.InviteDto;
import com.filevault.group.model.Group;
import com.filevault.group.model.GroupInvite;
import com.filevault.group.repository.GroupInviteRepository;
import com.filevault.group.repository.GroupRepository;
import com.filevault.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Objects;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class GroupService {

    private static final int DEFAULT_INVITE_DAYS = 7;
    private static final int DEFAULT_INVITE_MAX_USES = 50;

    private final GroupRepository groupRepository;
    private final UserRepository userRepository;
    private final GroupInviteRepository groupInviteRepository;

    @Value("${app.frontend-url:http://localhost:5173}")
    private String frontendUrl;

    public Group createGroup(UUID ownerId, String name) {
        Objects.requireNonNull(ownerId, "ownerId");
        Objects.requireNonNull(name, "name");

        Group group = new Group();
        group.setId(UUID.randomUUID());
        group.setName(name);
        group.setOwnerId(ownerId);
        group.setOwnerName(resolveOwnerName(ownerId));
        group.getMemberIds().add(ownerId);
        group.setCreatedAt(now());
        return groupRepository.save(group);
    }

    @Transactional
    public void deleteGroup(UUID groupId, UUID requesterId) {
        Group group = get(groupId);
        verifyOwner(requesterId, group);

        groupInviteRepository.findAllByGroupId(groupId)
                .forEach(inv -> groupInviteRepository.deleteById(inv.getId()));

        groupRepository.deleteById(groupId);
    }

    public Group leave(UUID groupId, UUID userId) {
        Group group = get(groupId);
        if (group.getOwnerId().equals(userId)) {
            throw Exc.gen(HttpStatus.BAD_REQUEST, "Operation Not Allowed", "Group owner cannot leave their own group.");
        }
        group.getMemberIds().remove(userId);
        return groupRepository.save(group);
    }

    public List<Group> listForUser(UUID userId) {
        return groupRepository.findByMemberIdsContains(userId);
    }

    public Group get(UUID groupId) {
        return groupRepository.findById(groupId)
                .orElseThrow(() -> Exc.gen(HttpStatus.NOT_FOUND, "Group Not Found", "The requested group does not exist."));
    }

    public List<GroupDto> listForUserDto(UUID userId) {
        return listForUser(userId).stream().map(this::toDto).toList();
    }

    public GroupDto getDto(UUID groupId) {
        return toDto(get(groupId));
    }

    private GroupDto toDto(Group g) {
        String ownerName = isBlank(g.getOwnerName()) ? resolveOwnerName(g.getOwnerId()) : g.getOwnerName();
        int memberCount = g.getMemberIds() == null ? 0 : g.getMemberIds().size();

        return new GroupDto(
                g.getId(),
                g.getName(),
                g.getOwnerId(),
                ownerName,
                memberCount,
                g.getCreatedAt()
        );
    }

    private String resolveOwnerName(UUID ownerId) {
        return userRepository.findById(ownerId)
                .map(u -> isBlank(u.getUsername()) ? "User" : u.getUsername())
                .orElse("User");
    }

    public InviteDto createInvite(UUID requesterId, UUID groupId, Integer days, Integer maxUses) {
        Group group = get(groupId);
        verifyOwner(requesterId, group);

        GroupInvite inv = new GroupInvite();
        inv.setId(UUID.randomUUID());
        inv.setGroupId(groupId);
        inv.setToken(UUID.randomUUID().toString().replace("-", ""));
        inv.setCreatedBy(requesterId);
        inv.setCreatedAt(now());
        inv.setExpiresAt(now().plus(Duration.ofDays(orDefault(days, DEFAULT_INVITE_DAYS))));
        inv.setMaxUses(orDefault(maxUses, DEFAULT_INVITE_MAX_USES));
        inv.setUsedCount(0);
        inv.setRevoked(false);

        groupInviteRepository.save(inv);
        return toInviteDto(inv);
    }

    public List<InviteDto> listInvites(UUID requesterId, UUID groupId) {
        Group group = get(groupId);
        verifyOwner(requesterId, group);

        return groupInviteRepository.findAllByGroupId(groupId)
                .stream()
                .map(this::toInviteDto)
                .toList();
    }

    @Transactional
    public void revokeInvite(UUID requesterId, UUID inviteId) {
        GroupInvite inv = groupInviteRepository.findById(inviteId)
                .orElseThrow(() -> Exc.gen(HttpStatus.NOT_FOUND, "Invite Not Found", "Invite does not exist."));

        Group group = get(inv.getGroupId());
        verifyOwner(requesterId, group);

        if (!inv.isRevoked()) {
            inv.setRevoked(true);
            groupInviteRepository.save(inv);
        }
    }

    @Transactional
    public Group joinByToken(UUID userId, String token) {
        GroupInvite inv = groupInviteRepository.findByToken(token)
                .orElseThrow(() -> Exc.gen(HttpStatus.NOT_FOUND, "Invalid Invite", "Invite not found."));

        ensureInviteUsable(inv);

        Group group = get(inv.getGroupId());
        if (!group.getMemberIds().contains(userId)) {
            group.getMemberIds().add(userId);
            groupRepository.save(group);
        }

        inv.setUsedCount(inv.getUsedCount() + 1);
        groupInviteRepository.save(inv);

        return group;
    }

    private void ensureInviteUsable(GroupInvite inv) {
        if (inv.isRevoked()) {
            throw Exc.gen(HttpStatus.BAD_REQUEST, "Invite Revoked", "This invite was revoked.");
        }
        if (inv.getExpiresAt() != null && now().isAfter(inv.getExpiresAt())) {
            throw Exc.gen(HttpStatus.BAD_REQUEST, "Invite Expired", "This invite has expired.");
        }
        if (inv.getMaxUses() != null && inv.getUsedCount() >= inv.getMaxUses()) {
            throw Exc.gen(HttpStatus.BAD_REQUEST, "Invite Used Up", "This invite has reached its usage limit.");
        }
    }

    private InviteDto toInviteDto(GroupInvite inv) {
        Integer remaining = inv.getMaxUses() == null ? null : inv.getMaxUses() - inv.getUsedCount();
        String url = frontendUrl + "/invite?token=" + inv.getToken();

        return new InviteDto(
                inv.getId(),
                inv.getGroupId(),
                inv.getToken(),
                url,
                inv.getExpiresAt(),
                inv.getMaxUses(),
                remaining,
                inv.isRevoked()
        );
    }

    private void verifyOwner(UUID requesterId, Group group) {
        if (!group.getOwnerId().equals(requesterId)) {
            throw Exc.gen(HttpStatus.FORBIDDEN, "Access Denied", "Only the group owner can perform this action.");
        }
    }

    private static boolean isBlank(String s) {
        return s == null || s.isBlank();
    }

    private static Instant now() {
        return Instant.now();
    }

    private static int orDefault(Integer value, int def) {
        return value == null ? def : value;
    }
}
