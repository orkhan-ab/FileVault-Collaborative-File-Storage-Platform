package com.filevault.file.service;

import com.filevault.config.Exc;
import com.filevault.file.model.FileMetadata;
import com.filevault.file.repository.FileRepository;
import com.filevault.group.model.Group;
import com.filevault.group.service.GroupService;
import io.minio.GetObjectArgs;
import io.minio.MinioClient;
import io.minio.PutObjectArgs;
import io.minio.RemoveObjectArgs;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.time.Instant;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FileService {

    private final MinioClient minioClient;
    private final FileRepository fileRepository;
    private final GroupService groupService;

    @Value("${minio.bucket}")
    private String bucket;

    /** Max single-file size (default 50MB) */
    @Value("${app.files.max-size-bytes:52428800}")
    private long maxFileSize;

    /** Per-user storage limit (default 150MB) */
    @Value("${app.files.user-max-bytes:157286400}")
    private long userMaxBytes;

    public List<FileMetadata> uploadFiles(UUID userId, UUID groupId, List<MultipartFile> files) {
        if (groupId != null) ensureGroupMember(groupId, userId);

        final long currentUsage = getUserStorageUsed(userId);
        final long batchSize = files.stream().mapToLong(MultipartFile::getSize).sum();
        ensureUnderUserQuota(currentUsage + batchSize);

        return files.stream()
                .map(file -> uploadSingle(userId, groupId, file))
                .toList();
    }

    public List<FileMetadata> getGroupFiles(UUID groupId, UUID userId) {
        ensureGroupMember(groupId, userId);
        return fileRepository.findAllByGroupId(groupId);
    }

    public FileMetadata getFileInfo(UUID fileId, UUID userId) {
        FileMetadata file = fileRepository.findById(fileId)
                .orElseThrow(() -> Exc.gen(HttpStatus.NOT_FOUND, "File Not Found", "The requested file does not exist."));
        verifyReadAccess(userId, file);
        return file;
    }

    @Transactional
    public void deleteFile(UUID fileId, UUID userId) {
        FileMetadata file = getFileInfo(fileId, userId);
        verifyWriteAccess(userId, file);

        final String key = file.getStorageKey();
        final long refs = fileRepository.countByStorageKey(key);

        try {
            fileRepository.deleteById(fileId);
            if (refs <= 1) {
                minioClient.removeObject(RemoveObjectArgs.builder()
                        .bucket(bucket)
                        .object(key)
                        .build());
            }
        } catch (Exception e) {
            throw Exc.gen(HttpStatus.INTERNAL_SERVER_ERROR, "Deletion Failed", "Failed to delete file.");
        }
    }

    public byte[] downloadFile(UUID fileId, UUID userId) {
        FileMetadata file = getFileInfo(fileId, userId);
        verifyReadAccess(userId, file);
        try (InputStream is = minioClient.getObject(GetObjectArgs.builder()
                .bucket(bucket)
                .object(file.getStorageKey())
                .build())) {
            return is.readAllBytes();
        } catch (Exception e) {
            throw Exc.gen(HttpStatus.INTERNAL_SERVER_ERROR, "Download Failed", "Failed to download file.");
        }
    }

    @Transactional
    public FileMetadata renameFile(UUID fileId, String newName, UUID userId) {
        if (isBlank(newName)) {
            throw Exc.gen(HttpStatus.BAD_REQUEST, "Invalid Name", "New name cannot be empty.");
        }
        FileMetadata file = getFileInfo(fileId, userId);
        verifyWriteAccess(userId, file);
        file.setOriginalName(newName.trim());
        return fileRepository.save(file);
    }

    public List<FileMetadata> getPersonalFiles(UUID userId) {
        return fileRepository.findAllByOwnerIdAndGroupIdIsNull(userId);
    }

    public List<FileMetadata> listRecentUploads(UUID userId) {
        return fileRepository.findAllByOwnerIdOrderByUploadedAtDesc(userId);
    }

    public long getUserStorageUsed(UUID userId) {
        return fileRepository.getUsedStorage(userId);
    }

    public List<FileMetadata> getFilesByCategory(UUID userId, String category) {
        return fileRepository.findAllByOwnerIdAndGroupIdIsNullAndCategory(userId, category);
    }

    public List<FileMetadata> searchPersonal(UUID userId, String q) {
        final String query = normalize(q);
        if (query.length() < 2) {
            return fileRepository.findAllByOwnerIdAndGroupIdIsNullAndOriginalNameContainingIgnoreCase(userId, query);
        }
        return fileRepository.searchPersonalRegex(userId, buildAndRegex(query));
    }

    public List<FileMetadata> searchGroup(UUID groupId, UUID userId, String q) {
        ensureGroupMember(groupId, userId);
        final String query = normalize(q);
        if (query.length() < 2) {
            return fileRepository.findAllByGroupIdAndOriginalNameContainingIgnoreCase(groupId, query);
        }
        return fileRepository.searchGroupRegex(groupId, buildAndRegex(query));
    }

    @Transactional
    public FileMetadata shareFile(UUID fileId, UUID groupId, UUID userId) {
        FileMetadata src = getFileInfo(fileId, userId);
        verifyWriteAccess(userId, src); // only owner can share
        ensureGroupMember(groupId, userId);

        if (fileRepository.existsByStorageKeyAndGroupId(src.getStorageKey(), groupId)) {
            throw Exc.gen(HttpStatus.CONFLICT, "Already Shared", "This file is already available in the selected group.");
        }

        FileMetadata shared = new FileMetadata();
        shared.setId(UUID.randomUUID());
        shared.setOriginalName(src.getOriginalName());
        shared.setStorageKey(src.getStorageKey());
        shared.setContentType(src.getContentType());
        shared.setSize(src.getSize());
        shared.setOwnerId(src.getOwnerId());
        shared.setGroupId(groupId);
        shared.setCategory(src.getCategory());
        shared.setUploadedAt(now());

        return fileRepository.save(shared);
    }

    private FileMetadata uploadSingle(UUID userId, UUID groupId, MultipartFile file) {
        final String originalName = file.getOriginalFilename();

        if (groupId == null && fileRepository.existsByOriginalNameAndSizeAndOwnerId(originalName, file.getSize(), userId)) {
            throw Exc.gen(HttpStatus.CONFLICT, "Duplicate File", "A file with the same name and size already exists.");
        }

        ensureUnderPerFileLimit(file.getSize());

        final String contentType = effectiveContentType(file);
        final String fileKey = UUID.randomUUID() + "_" + (originalName == null ? "unnamed" : originalName);

        try (InputStream is = file.getInputStream()) {
            minioClient.putObject(
                    PutObjectArgs.builder()
                            .bucket(bucket)
                            .object(fileKey)
                            .stream(is, file.getSize(), -1)
                            .contentType(contentType)
                            .build()
            );

            FileMetadata meta = new FileMetadata();
            meta.setId(UUID.randomUUID());
            meta.setOriginalName(originalName);
            meta.setStorageKey(fileKey);
            meta.setContentType(contentType);
            meta.setSize(file.getSize());
            meta.setOwnerId(userId);
            meta.setGroupId(groupId);
            meta.setCategory(categorize(contentType, originalName));
            meta.setUploadedAt(now());

            return fileRepository.save(meta);

        } catch (Exception e) {
            throw Exc.gen(HttpStatus.INTERNAL_SERVER_ERROR, "Upload Failed", "Failed to upload file: " + originalName);
        }
    }

    private void verifyReadAccess(UUID userId, FileMetadata file) {
        if (safeEquals(file.getOwnerId(), userId)) return;
        if (file.getGroupId() != null) {
            Group group = groupService.get(file.getGroupId());
            if (group.getMemberIds().contains(userId)) return;
        }
        throw Exc.gen(HttpStatus.FORBIDDEN, "Access Denied", "You cannot access this file.");
    }

    private void verifyWriteAccess(UUID userId, FileMetadata file) {
        if (!safeEquals(file.getOwnerId(), userId)) {
            throw Exc.gen(HttpStatus.FORBIDDEN, "Access Denied", "Only the owner can modify this file.");
        }
    }

    private void ensureGroupMember(UUID groupId, UUID userId) {
        Group group = groupService.get(groupId);
        if (!group.getMemberIds().contains(userId)) {
            throw Exc.gen(HttpStatus.FORBIDDEN, "Access Denied", "You are not a member of this group.");
        }
    }

    private void ensureUnderUserQuota(long prospectiveTotalBytes) {
        if (prospectiveTotalBytes > userMaxBytes) {
            long mb = Math.round(userMaxBytes / 1024.0 / 1024.0);
            throw Exc.gen(HttpStatus.BAD_REQUEST, "Storage limit exceeded",
                    "You have exceeded your %d MB storage limit. Delete files to free up space.".formatted(mb));
        }
    }

    private void ensureUnderPerFileLimit(long sizeBytes) {
        if (sizeBytes > maxFileSize) {
            long mb = Math.round(maxFileSize / 1024.0 / 1024.0);
            throw Exc.gen(HttpStatus.PAYLOAD_TOO_LARGE, "File Too Large",
                    "The uploaded file exceeds the %d MB limit.".formatted(mb));
        }
    }

    private static String normalize(String q) { return q == null ? "" : q.trim(); }

    private static String buildAndRegex(String q) {
        String tokens = Arrays.stream(q.split("\\s+"))
                .filter(s -> !s.isBlank())
                .map(Pattern::quote)
                .map(t -> "(?=.*" + t + ")")
                .collect(Collectors.joining());
        return tokens + ".*";
    }

    private static String effectiveContentType(MultipartFile file) {
        String ct = file.getContentType();
        return isBlank(ct) ? "application/octet-stream" : ct;
    }

    private static String categorize(String contentType, String filename) {
        String ct = isBlank(contentType) ? "" : contentType.toLowerCase();
        String name = isBlank(filename) ? "" : filename.toLowerCase();

        if (ct.startsWith("image/")) return "Images";
        if (ct.startsWith("video/") || ct.startsWith("audio/")) return "Media";

        if (ct.equals("application/pdf")
                || ct.contains("word")
                || ct.contains("officedocument")
                || ct.contains("msword")
                || ct.contains("excel")
                || ct.contains("spreadsheetml")
                || ct.contains("powerpoint")
                || ct.contains("presentationml")
                || ct.contains("text/plain")
                || ct.contains("rtf")) return "Documents";

        if (ct.contains("zip") || ct.contains("rar") || ct.contains("7z") || ct.contains("tar") || ct.contains("gzip"))
            return "Archives";
        if (name.endsWith(".zip") || name.endsWith(".rar") || name.endsWith(".7z")
                || name.endsWith(".tar") || name.endsWith(".gz") || name.endsWith(".tgz") || name.endsWith(".bz2"))
            return "Archives";

        return "Others";
    }

    private static boolean isBlank(String s) {
        return s == null || s.isBlank();
    }

    private static boolean safeEquals(UUID a, UUID b) {
        return a != null && a.equals(b);
    }

    private static Instant now() {
        return Instant.now();
    }
}
