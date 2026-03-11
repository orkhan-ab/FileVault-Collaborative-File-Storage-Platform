package com.filevault.config;

import lombok.AllArgsConstructor;
import lombok.Data;
import org.springframework.http.HttpStatus;

@Data
@AllArgsConstructor
public class ErrorDto {
    private int status;
    private String title;
    private String message;

    public static ErrorDto of(HttpStatus status, String title, String message) {
        return new ErrorDto(status.value(), title, message);
    }
}
