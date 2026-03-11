package com.filevault.user.controller;

import com.filevault.user.dto.LoginDto;
import com.filevault.user.dto.RegisterDto;
import com.filevault.user.internal.AuthInternalApi;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthInternalApi authInternalApi;

    public AuthController(AuthInternalApi authInternalApi) {
        this.authInternalApi = authInternalApi;
    }

    @PostMapping("/register")
    public String register(@Valid @RequestBody RegisterDto dto) {
        authInternalApi.register(dto);
        return "User registered";
    }

    @PostMapping("/login")
    public Map<String, String> login(@Valid @RequestBody LoginDto dto) {
        return Map.of("token", authInternalApi.login(dto));
    }

    @PostMapping("/logout")
    public String logout() {
        return "Client must discard the token";
    }
}
