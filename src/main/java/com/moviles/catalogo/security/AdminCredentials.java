package com.moviles.catalogo.security;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class AdminCredentials {

    private final String username;
    private final String password;

    public AdminCredentials(
        @Value("${admin.username:}") String username,
        @Value("${admin.password:}") String password
    ) {
        this.username = username;
        this.password = password;
    }

    public boolean matches(String candidateUsername, String candidatePassword) {
        return !username.isBlank()
            && !password.isBlank()
            && MessageDigest.isEqual(
                username.getBytes(StandardCharsets.UTF_8),
                candidateUsername.getBytes(StandardCharsets.UTF_8)
            )
            && MessageDigest.isEqual(
                password.getBytes(StandardCharsets.UTF_8),
                candidatePassword.getBytes(StandardCharsets.UTF_8)
            );
    }
}
