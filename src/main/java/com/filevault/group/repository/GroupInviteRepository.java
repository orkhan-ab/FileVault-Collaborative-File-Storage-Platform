package com.filevault.group.repository;

import com.filevault.group.model.GroupInvite;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface GroupInviteRepository extends MongoRepository<GroupInvite, UUID> {

    Optional<GroupInvite> findByToken(String token);

    List<GroupInvite> findAllByGroupId(UUID groupId);
}
