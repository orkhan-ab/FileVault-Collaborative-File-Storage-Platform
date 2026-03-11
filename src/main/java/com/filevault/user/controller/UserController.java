package com.filevault.user.controller;

import com.filevault.user.dto.UserUpdateDto;
import com.filevault.user.internal.UserInternalApi;
import com.filevault.user.model.User;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/user")
public class UserController {

    private final UserInternalApi userInternalApi;

    public UserController(UserInternalApi userInternalApi) {
        this.userInternalApi = userInternalApi;
    }

    @GetMapping("/me")
    public User getMe(Authentication auth) {
        UUID userId = (UUID) auth.getPrincipal();
        return userInternalApi.get(userId);
    }

    @PatchMapping("/password")
    public String updatePassword(Authentication auth, @Valid @RequestBody UserUpdateDto dto) {
        UUID userId = (UUID) auth.getPrincipal();
        userInternalApi.updatePassword(userId, dto);
        return "Password updated.";
    }

    @DeleteMapping("/delete")
    public String delete(Authentication auth) {
        UUID userId = (UUID) auth.getPrincipal();
        userInternalApi.delete(userId);
        return "User deleted.";
    }
}
