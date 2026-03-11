package com.filevault.group.repository;

import com.filevault.group.model.Group;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.UUID;

public interface GroupRepository extends MongoRepository<Group, UUID> {

    List<Group> findByMemberIdsContains(UUID userId);
}
