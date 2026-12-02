package com.lacouf.rsbjwt.security;

import com.lacouf.rsbjwt.model.auth.Role;
import com.lacouf.rsbjwt.repository.users.UserAppRepository;
import com.lacouf.rsbjwt.service.users.AccountAccessService;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

import static org.springframework.http.HttpMethod.*;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity // Enables @PreAuthorize, @PostAuthorize, etc.
@RequiredArgsConstructor
public class SecurityConfiguration {

    private final JwtTokenProvider jwtTokenProvider;
    private final UserAppRepository userRepository;
    private final JwtAuthenticationEntryPoint authenticationEntryPoint;
    private final AccountAccessService accountAccessService;

    // PUBLIC PATHS
    private static final String USER_LOGIN_PATH = "/api/login";
    private static final String DISCIPLINES_LIST_PATH = "/api/disciplines";
    private static final String ROLES_LIST_PATH = "/api/roles";
    private static final String USER_CV_MAX_SIZE_PATH = "/api/max-cv-size";
    private static final String DEV_PATH = "/api/dev/**";
    private static final String REGISTRATION_SESSION_PATH = "/api/sessions/registration";

    // SIGN-UP PATHS
    private static final String STUDENT_SIGNUP_PATH = "/api/student/signup";
    private static final String TEACHER_SIGNUP_PATH = "/api/teacher/signup";
    private static final String EMPLOYER_SIGNUP_PATH = "/api/employer/signup";

    // LOGGED-IN USER PATH
    private static final String CURRENT_USER_PATH = "/api/users/current";
    private static final String USER_STATUS_PATH = "/api/users/status";
    private static final String SESSIONS_PATH = "/api/sessions";
    private static final String PROFILE_PATH = "/api/users/profile/**";

    // ROLES PATHS
    private static final String STUDENT_PATH = "/api/student/**";
    private static final String EMPLOYER_PATH = "/api/employer/**";
    private static final String MANAGER_PATH = "/api/manager/**";
    private static final String TEACHER_PATH = "/api/teacher/**";

    // NOTIFICATIONS PATH
    private static final String NOTIFICATIONS_PATH = "/api/notifications/**";

    // CONTRACTS PATH
    private static final String CONTRACTS_PATH = "/api/contracts/**";

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) {
        http
                .csrf(AbstractHttpConfigurer::disable)
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .authorizeHttpRequests(auth -> auth
                        // PUBLIC
                        .requestMatchers(OPTIONS, "/**").permitAll() // Allow CORS preflight requests
                        .requestMatchers(POST, USER_LOGIN_PATH).permitAll()
                        .requestMatchers(GET, DISCIPLINES_LIST_PATH).permitAll()
                        .requestMatchers(GET, ROLES_LIST_PATH).permitAll()
                        .requestMatchers(GET, USER_CV_MAX_SIZE_PATH).permitAll()
                        .requestMatchers(DEV_PATH).permitAll()
                        .requestMatchers(GET, REGISTRATION_SESSION_PATH).permitAll()

                        // SIGN-UP
                        .requestMatchers(POST, STUDENT_SIGNUP_PATH).permitAll()
                        .requestMatchers(POST, TEACHER_SIGNUP_PATH).permitAll()
                        .requestMatchers(POST, EMPLOYER_SIGNUP_PATH).permitAll()

                        // LOGGED-IN USER
                        .requestMatchers(GET, CURRENT_USER_PATH).authenticated()
                        .requestMatchers(GET, USER_STATUS_PATH).authenticated()
                        .requestMatchers(GET, SESSIONS_PATH).authenticated()
                        .requestMatchers(PROFILE_PATH).hasAnyAuthority(Role.STUDENT.name(), Role.MANAGER.name(), Role.EMPLOYER.name(), Role.TEACHER.name())

                        // NOTIFICATIONS
                        .requestMatchers(NOTIFICATIONS_PATH).hasAnyAuthority(Role.STUDENT.name(), Role.MANAGER.name(), Role.EMPLOYER.name(), Role.TEACHER.name())

                        // CONTRACTS
                        .requestMatchers(CONTRACTS_PATH).hasAnyAuthority(Role.MANAGER.name(), Role.EMPLOYER.name(), Role.STUDENT.name())

                        // ROLES
                        .requestMatchers(STUDENT_PATH).hasAuthority(Role.STUDENT.name())
                        .requestMatchers(EMPLOYER_PATH).hasAuthority(Role.EMPLOYER.name())
                        .requestMatchers(MANAGER_PATH).hasAuthority(Role.MANAGER.name())
                        .requestMatchers(TEACHER_PATH).hasAuthority(Role.TEACHER.name())

                        .requestMatchers("/error").permitAll()

                        .anyRequest().authenticated() // Changed from denyAll() to authenticated() - more common, adjust if denyAll is strictly needed
                ) // for h2-console
                .sessionManagement((secuManagement) -> secuManagement.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .addFilterBefore(jwtAuthenticationFilter(), UsernamePasswordAuthenticationFilter.class)
                .exceptionHandling(configurer -> configurer.authenticationEntryPoint(authenticationEntryPoint));

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();

        // 1. Specify allowed origins (VERY IMPORTANT!)
        //    Must match your React app's URL exactly (e.g., http://localhost:3000)
        //    Do NOT use "*" if you need credentials (like sending Authorization headers)
        configuration.setAllowedOrigins(List.of("http://localhost:3000")); // Adjust if your frontend runs elsewhere

        // 2. Specify allowed HTTP methods
        configuration.setAllowedMethods(Arrays.asList(
                HttpMethod.GET.name(),
                HttpMethod.POST.name(),
                HttpMethod.PUT.name(),
                HttpMethod.DELETE.name(),
                HttpMethod.OPTIONS.name() // Crucial for preflight requests
        ));

        // 3. Specify allowed headers
        //    Include standard headers and importantly "Authorization" for JWT,
        //    and "Content-Type". Add any other custom headers your frontend sends.
        configuration.setAllowedHeaders(Arrays.asList(
                "Authorization",
                "Cache-Control",
                "Content-Type",
                "Accept",
                "X-Requested-With"
                // Add any other headers needed by your frontend
        ));

        // 4. Allow credentials (cookies, Authorization headers)
        //    Required if your frontend sends credentials.
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        // Apply this configuration to all paths /**
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public JwtAuthenticationFilter jwtAuthenticationFilter() {
        return new JwtAuthenticationFilter(jwtTokenProvider, userRepository, accountAccessService);
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration authenticationConfiguration) {
        return authenticationConfiguration.getAuthenticationManager();
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}