package com.filevault.user.internal;

import com.filevault.user.dto.LoginDto;
import com.filevault.user.dto.RegisterDto;
import com.filevault.user.service.AuthService;
import org.springframework.stereotype.Component;

@Component
public class AuthInternalApi {

    private final AuthService authService;

    public AuthInternalApi(AuthService authService) {
        this.authService = authService;
    }

    public void register(RegisterDto dto) {
        authService.register(dto.email(), dto.username() ,dto.password());
    }

    public String login(LoginDto dto) {
        return authService.login(dto.email(), dto.password());
    }
}

