package com.filevault.file.repository;

import com.filevault.file.model.FileMetadata;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

import java.util.List;
import java.util.UUID;

public interface FileRepository extends MongoRepository<FileMetadata, UUID> {

    List<FileMetadata> findAllByOwnerId(UUID ownerId);

    boolean existsByOriginalNameAndSizeAndOwnerId(String originalName, long size, UUID ownerId);

    List<FileMetadata> findAllByOwnerIdOrderByUploadedAtDesc(UUID ownerId);

    boolean existsByStorageKeyAndGroupId(String storageKey, UUID groupId);

    long countByStorageKey(String storageKey);

    default long getUsedStorage(UUID ownerId) {
        return findAllByOwnerId(ownerId).stream().mapToLong(FileMetadata::getSize).sum();
    }

    List<FileMetadata> findAllByGroupId(UUID groupId);

    List<FileMetadata> findAllByOwnerIdAndGroupIdIsNull(UUID ownerId);

    List<FileMetadata> findAllByOwnerIdAndGroupIdIsNullAndOriginalNameContainingIgnoreCase(UUID ownerId, String q);

    List<FileMetadata> findAllByGroupIdAndOriginalNameContainingIgnoreCase(UUID groupId, String q);

    @Query("{ 'ownerId': ?0, 'groupId': null, 'originalName': { $regex: ?1, $options: 'i' } }")
    List<FileMetadata> searchPersonalRegex(UUID ownerId, String regex);

    @Query("{ 'groupId': ?0, 'originalName': { $regex: ?1, $options: 'i' } }")
    List<FileMetadata> searchGroupRegex(UUID groupId, String regex);

    List<FileMetadata> findAllByOwnerIdAndGroupIdIsNullAndCategory(UUID ownerId, String category);

}
