package com.filevault.config;

import org.springframework.http.HttpStatus;

public class Exc {
    public static RuntimeException gen(HttpStatus status, String title, String message) {
        return new AppException(ErrorDto.of(status, title, message));
    }
}
