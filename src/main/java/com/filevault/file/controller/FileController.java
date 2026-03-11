package com.filevault.file.controller;

import com.filevault.file.internal.FileInternalApi;
import com.filevault.file.model.FileMetadata;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/files")
public class FileController {

    private final FileInternalApi fileInternalApi;

    public FileController(FileInternalApi fileInternalApi) {
        this.fileInternalApi = fileInternalApi;
    }

    @PostMapping("/upload")
    public List<FileMetadata> upload(
            @RequestParam("files") List<MultipartFile> files,
            @RequestParam(value = "groupId", required = false) UUID groupId,
            Authentication auth
    ) {
        UUID userId = UUID.fromString(auth.getName());
        return fileInternalApi.upload(userId, groupId, files);
    }

    @GetMapping("/{fileId}")
    public FileMetadata getFileInfo(@PathVariable UUID fileId, Authentication auth) {
        UUID userId = UUID.fromString(auth.getName());
        return fileInternalApi.getFileInfo(fileId, userId);
    }

    @DeleteMapping("/{fileId}")
    public String deleteFile(@PathVariable UUID fileId, Authentication auth) {
        UUID userId = UUID.fromString(auth.getName());
        fileInternalApi.deleteFile(fileId, userId);
        return "File deleted.";
    }

    @GetMapping("/download/{fileId}")
    public ResponseEntity<byte[]> downloadFile(@PathVariable UUID fileId, Authentication auth) {
        UUID userId = UUID.fromString(auth.getName());
        FileMetadata file = fileInternalApi.getFileInfo(fileId, userId);
        byte[] content = fileInternalApi.downloadFile(fileId, userId);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(file.getContentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + file.getOriginalName() + "\"")
                .body(content);
    }

    @PatchMapping("/{fileId}/rename")
    public FileMetadata renameFile(@PathVariable UUID fileId, @RequestParam String newName, Authentication auth) {
        UUID userId = UUID.fromString(auth.getName());
        return fileInternalApi.renameFile(fileId, newName, userId);
    }

    @PostMapping("/{fileId}/share")
    public FileMetadata shareFile(@PathVariable UUID fileId,
                                  @RequestParam UUID groupId,
                                  Authentication auth) {
        UUID userId = UUID.fromString(auth.getName());
        return fileInternalApi.shareFile(fileId, groupId, userId);
    }

    @GetMapping("/personal")
    public List<FileMetadata> getPersonalFiles(Authentication auth) {
        UUID userId = UUID.fromString(auth.getName());
        return fileInternalApi.getPersonalFiles(userId);
    }


    @GetMapping("/recent")
    public List<FileMetadata> getRecentUploads(Authentication auth) {
        UUID userId = UUID.fromString(auth.getName());
        return fileInternalApi.listRecent(userId);
    }

    @GetMapping("/usage")
    public Map<String, Object> getStorageUsage(Authentication auth) {
        UUID userId = UUID.fromString(auth.getName());
        long used = fileInternalApi.getUsedStorage(userId);
        long max = 5L * 1024 * 1024 * 1024; // e.g. 5 GB max

        return Map.of(
                "usedBytes", used,
                "maxBytes", max
        );
    }

    @GetMapping("/group/{groupId}")
    public List<FileMetadata> getGroupFiles(@PathVariable UUID groupId, Authentication auth) {
        UUID userId = UUID.fromString(auth.getName());
        return fileInternalApi.getGroupFiles(groupId, userId);
    }

    @GetMapping("/category/{category}")
    public List<FileMetadata> getFilesByCategory(@PathVariable String category, Authentication auth) {
        UUID userId = UUID.fromString(auth.getName());
        return fileInternalApi.getFilesByCategory(userId, category);
    }

    @GetMapping("/search")
    public List<FileMetadata> searchPersonal(@RequestParam("q") String q, Authentication auth) {
        UUID userId = UUID.fromString(auth.getName());
        return fileInternalApi.searchPersonal(userId, q);
    }

    @GetMapping("/group/{groupId}/search")
    public List<FileMetadata> searchGroup(@PathVariable UUID groupId,
                                          @RequestParam("q") String q,
                                          Authentication auth) {
        UUID userId = UUID.fromString(auth.getName());
        return fileInternalApi.searchGroup(groupId, userId, q);
    }
}
