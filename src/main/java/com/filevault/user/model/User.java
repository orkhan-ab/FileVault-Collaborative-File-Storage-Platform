package com.filevault.user.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.UUID;

@Data
@Document("users")
public class User {
    @Id
    private UUID id;
    private String username;
    private String email;
    private String password;
    private String role = "USER";

    public User() {}

    public User(String email, String username, String password) {
        this.id = UUID.randomUUID();
        this.email = email;
        this.username = username;
        this.password = password;
    }


}

