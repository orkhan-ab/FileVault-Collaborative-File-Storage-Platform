package com.filevault.config;

import lombok.Getter;

@Getter
public class AppException extends RuntimeException {
    private final ErrorDto error;

    public AppException(ErrorDto error) {
        super(error.getMessage());
        this.error = error;
    }
}
