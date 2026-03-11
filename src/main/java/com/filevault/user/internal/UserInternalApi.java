package com.filevault.user.internal;

import com.filevault.user.dto.UserUpdateDto;
import com.filevault.user.model.User;
import com.filevault.user.service.UserService;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
public class UserInternalApi {

    private final UserService userService;

    public UserInternalApi(UserService userService) {
        this.userService = userService;
    }

    public User get(UUID userId) {
        return userService.get(userId);
    }

    public void updatePassword(UUID userId, UserUpdateDto dto) {
        userService.changePassword(userId, dto.newPassword());
    }

    public void delete(UUID userId) {
        userService.delete(userId);
    }
}
