package com.filevault.user.service;

import com.filevault.config.Exc;
import com.filevault.user.model.User;
import com.filevault.user.repository.UserRepository;
import com.filevault.user.security.JwtTokenService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    private final UserRepository userRepository;
    private final JwtTokenService jwtService;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    public AuthService(UserRepository userRepository, JwtTokenService jwtService) {
        this.userRepository = userRepository;
        this.jwtService = jwtService;
    }

    public void register(String email, String username, String password) {
        if (userRepository.findByEmail(email).isPresent()) {
            throw Exc.gen(HttpStatus.CONFLICT, "Email Exists", "An account with this email already exists.");
        }

        User user = new User(email, username, encoder.encode(password));
        user.setRole("USER");
        userRepository.save(user);
    }


    public String login(String email, String password) {
        return userRepository.findByEmail(email)
                .filter(user -> encoder.matches(password, user.getPassword()))
                .map(user -> jwtService.generateToken(user.getId(), user.getRole()))
                .orElseThrow(() ->
                        Exc.gen(HttpStatus.UNAUTHORIZED, "Invalid Credentials", "The email or password is incorrect.")
                );
    }
}

