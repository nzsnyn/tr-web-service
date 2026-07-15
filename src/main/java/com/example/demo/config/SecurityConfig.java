package com.example.demo.config;

import com.example.demo.security.JwtAuthenticationFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                // Public
                .requestMatchers("/", "/error", "/favicon.ico").permitAll()
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers("/swagger-ui/**", "/swagger-ui.html", "/v3/api-docs/**", "/openapi.yaml").permitAll()

                // User management — ADMIN only
                .requestMatchers(HttpMethod.GET, "/api/users").hasRole("ADMIN")
                .requestMatchers(HttpMethod.POST, "/api/users").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/users/**").hasRole("ADMIN")

                // Mahasiswa — ADMIN full, others read-only
                .requestMatchers(HttpMethod.POST, "/api/mahasiswa").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PUT, "/api/mahasiswa/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/mahasiswa/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.GET, "/api/mahasiswa/**").authenticated()

                // Dosen — ADMIN full, others read-only
                .requestMatchers(HttpMethod.POST, "/api/dosen").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PUT, "/api/dosen/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/dosen/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.GET, "/api/dosen/**").authenticated()

                // Mata Kuliah — ADMIN full, others read-only
                .requestMatchers(HttpMethod.POST, "/api/mata-kuliah").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PUT, "/api/mata-kuliah/**").hasRole("ADMIN") // includes /prasyarat
                .requestMatchers(HttpMethod.DELETE, "/api/mata-kuliah/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.GET, "/api/mata-kuliah/**").authenticated()

                // Kelas — ADMIN full, others read-only
                .requestMatchers(HttpMethod.POST, "/api/kelas").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PUT, "/api/kelas/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/kelas/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.GET, "/api/kelas/**").authenticated()

                // Registrasi MK — mixed access
                .requestMatchers(HttpMethod.POST, "/api/registrasi-mk").hasAnyRole("ADMIN", "MAHASISWA")
                .requestMatchers(HttpMethod.PATCH, "/api/registrasi-mk/**").hasAnyRole("ADMIN", "DOSEN")
                .requestMatchers(HttpMethod.DELETE, "/api/registrasi-mk/**").hasAnyRole("ADMIN", "MAHASISWA")
                .requestMatchers(HttpMethod.GET, "/api/registrasi-mk/**").authenticated()

                // Semester lifecycle — ADMIN full, others read-only
                .requestMatchers(HttpMethod.POST, "/api/semester").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PATCH, "/api/semester/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/semester/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.GET, "/api/semester/**").authenticated()

                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
