package com.filevault.group.controller;

import com.filevault.group.dto.GroupDto;
import com.filevault.group.dto.InviteDto;
import com.filevault.group.internal.GroupInternalApi;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/groups")
@RequiredArgsConstructor
public class GroupController {

    private final GroupInternalApi groupInternalApi;

    @PostMapping
    public GroupDto create(@RequestParam String name, Authentication auth) {
        UUID userId = (UUID) auth.getPrincipal();
        return groupInternalApi.create(userId, name);
    }

    @DeleteMapping("/{groupId}")
    public String delete(@PathVariable UUID groupId, Authentication auth) {
        UUID userId = (UUID) auth.getPrincipal();
        groupInternalApi.delete(groupId, userId);
        return "Group deleted.";
    }

    @PostMapping("/{groupId}/leave")
    public GroupDto leave(@PathVariable UUID groupId, Authentication auth) {
        UUID userId = (UUID) auth.getPrincipal();
        return groupInternalApi.leave(groupId, userId);
    }

    @GetMapping
    public List<GroupDto> listMine(Authentication auth) {
        UUID userId = (UUID) auth.getPrincipal();
        return groupInternalApi.listForUser(userId);
    }

    @GetMapping("/{groupId}")
    public GroupDto get(@PathVariable UUID groupId) {
        return groupInternalApi.get(groupId);
    }

    @PostMapping("/{groupId}/invites")
    public InviteDto createInvite(@PathVariable UUID groupId,
                                  @RequestParam(required = false) Integer days,
                                  @RequestParam(required = false) Integer maxUses,
                                  Authentication auth) {
        UUID userId = (UUID) auth.getPrincipal();
        return groupInternalApi.createInvite(userId, groupId, days, maxUses);
    }

    @GetMapping("/{groupId}/invites")
    public List<InviteDto> listInvites(@PathVariable UUID groupId, Authentication auth) {
        UUID userId = (UUID) auth.getPrincipal();
        return groupInternalApi.listInvites(userId, groupId);
    }

    @PostMapping("/invites/join")
    public GroupDto joinByInvite(@RequestParam String token, Authentication auth) {
        UUID userId = (UUID) auth.getPrincipal();
        return groupInternalApi.joinByToken(userId, token);
    }

    @PostMapping("/invites/{inviteId}/revoke")
    public String revokeInvite(@PathVariable UUID inviteId, Authentication auth) {
        UUID userId = (UUID) auth.getPrincipal();
        groupInternalApi.revokeInvite(userId, inviteId);
        return "Invite revoked.";
    }
}
