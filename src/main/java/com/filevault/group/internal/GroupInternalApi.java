package com.filevault.group.internal;

import com.filevault.group.dto.GroupDto;
import com.filevault.group.dto.InviteDto;
import com.filevault.group.model.Group;
import com.filevault.group.service.GroupService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class GroupInternalApi {

    private final GroupService groupService;

    public GroupDto create(UUID ownerId, String name) {
        Group g = groupService.createGroup(ownerId, name);
        return groupService.getDto(g.getId());
    }

    public void delete(UUID groupId, UUID requesterId) {
        groupService.deleteGroup(groupId, requesterId);
    }

    public GroupDto leave(UUID groupId, UUID userId) {
        Group g = groupService.leave(groupId, userId);
        return groupService.getDto(g.getId());
    }

    public List<GroupDto> listForUser(UUID userId) {
        return groupService.listForUserDto(userId);
    }

    public GroupDto get(UUID groupId) {
        return groupService.getDto(groupId);
    }

    public InviteDto createInvite(UUID requesterId, UUID groupId, Integer days, Integer maxUses) {
        return groupService.createInvite(requesterId, groupId, days, maxUses);
    }

    public List<InviteDto> listInvites(UUID requesterId, UUID groupId) {
        return groupService.listInvites(requesterId, groupId);
    }

    public GroupDto joinByToken(UUID userId, String token) {
        Group g = groupService.joinByToken(userId, token);
        return groupService.getDto(g.getId());
    }

    public void revokeInvite(UUID requesterId, UUID inviteId) {
        groupService.revokeInvite(requesterId, inviteId);
    }
}
