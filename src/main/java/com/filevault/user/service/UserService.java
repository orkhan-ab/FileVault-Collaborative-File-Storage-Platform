package com.filevault.user.service;

import com.filevault.config.Exc;
import com.filevault.user.model.User;
import com.filevault.user.repository.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Slf4j
@Service
public class UserService {
    private final UserRepository userRepository;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public User get(UUID id) {
        return userRepository.findById(id)
                .orElseThrow(() -> Exc.gen(HttpStatus.NOT_FOUND, "User Not Found", "No user with this ID exists."));
    }

    public void changePassword(UUID id, String newPassword) {
        User user = get(id);
        user.setPassword(encoder.encode(newPassword));
        userRepository.save(user);
        log.info("Changed password for user: {}", id);
    }

    public void delete(UUID id) {
        if (!userRepository.existsById(id)) {
            throw Exc.gen(HttpStatus.NOT_FOUND, "User Not Found", "Cannot delete a non-existent user.");
        }
        userRepository.deleteById(id);
        log.info("Deleted user: {}", id);
    }
}
