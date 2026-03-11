package com.filevault.file.internal;

import com.filevault.file.model.FileMetadata;
import com.filevault.file.service.FileService;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@Component
public class FileInternalApi {

    private final FileService fileService;

    public FileInternalApi(FileService fileService) {
        this.fileService = fileService;
    }

    public List<FileMetadata> upload(UUID userId, UUID groupId, List<MultipartFile> files) {
        return fileService.uploadFiles(userId, groupId, files);
    }

    public FileMetadata getFileInfo(UUID fileId, UUID userId) {
        return fileService.getFileInfo(fileId, userId);
    }

    public void deleteFile(UUID fileId, UUID userId) {
        fileService.deleteFile(fileId, userId);
    }

    public byte[] downloadFile(UUID fileId, UUID userId) {
        return fileService.downloadFile(fileId, userId);
    }

    public FileMetadata renameFile(UUID fileId, String newName, UUID userId) {
        return fileService.renameFile(fileId, newName, userId);
    }

    public FileMetadata shareFile(UUID fileId, UUID groupId, UUID userId) {
        return fileService.shareFile(fileId, groupId, userId);
    }

    public List<FileMetadata> getPersonalFiles(UUID userId) {
        return fileService.getPersonalFiles(userId);
    }

    public List<FileMetadata> listRecent(UUID userId) {
        return fileService.listRecentUploads(userId);
    }

    public long getUsedStorage(UUID userId) {
        return fileService.getUserStorageUsed(userId);
    }

    public List<FileMetadata> getFilesByCategory(UUID userId, String category) {
        return fileService.getFilesByCategory(userId, category);
    }

    public List<FileMetadata> getGroupFiles(UUID groupId, UUID userId) {
        return fileService.getGroupFiles(groupId, userId);
    }

    public List<FileMetadata> searchPersonal(UUID userId, String q) {
        return fileService.searchPersonal(userId, q);
    }

    public List<FileMetadata> searchGroup(UUID groupId, UUID userId, String q) {
        return fileService.searchGroup(groupId, userId, q);
    }

}
