package com.example.demo.dto;

import com.example.demo.model.Role;
import com.example.demo.model.UserStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
@AllArgsConstructor
public class AuthResponse {

    private String token;
    private String username;
    private Role role;
    private UserStatus status;
}
