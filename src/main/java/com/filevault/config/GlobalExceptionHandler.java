package com.filevault.config;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.MultipartException;

import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(AppException.class)
    public ResponseEntity<ErrorDto> handleAppException(AppException ex) {
        return ResponseEntity
                .status(ex.getError().getStatus())
                .body(ex.getError());
    }
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    @ResponseStatus(HttpStatus.PAYLOAD_TOO_LARGE) // 413
    public Map<String, Object> handleMaxUpload(MaxUploadSizeExceededException ex) {
        return Map.of(
                "code", "FILE_TOO_LARGE",
                "title", "File Too Large",
                "message", "Max per file is 50 MB."
        );
    }

    // Some containers wrap it as plain MultipartException — unwrap cause
    @ExceptionHandler(MultipartException.class)
    @ResponseStatus(HttpStatus.PAYLOAD_TOO_LARGE)
    public Map<String, Object> handleMultipart(MultipartException ex) {
        if (ex.getCause() instanceof MaxUploadSizeExceededException) {
            return Map.of(
                    "code", "FILE_TOO_LARGE",
                    "title", "File Too Large",
                    "message", "Max per file is 50 MB."
            );
        }
        return Map.of(
                "code", "MULTIPART_ERROR",
                "title", "Upload Error",
                "message", ex.getMostSpecificCause() != null
                        ? ex.getMostSpecificCause().getMessage()
                        : "Malformed multipart request."
        );
    }
}
