package com.lacouf.rsbjwt.security;

import com.lacouf.rsbjwt.exception.user.ExpiredJwtTokenException;
import com.lacouf.rsbjwt.model.user.UserApp;
import com.lacouf.rsbjwt.repository.users.UserAppRepository;
import com.lacouf.rsbjwt.exception.user.InvalidJwtTokenException;
import com.lacouf.rsbjwt.exception.user.UserNotFoundException;
import com.lacouf.rsbjwt.service.users.AccountAccessService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import io.jsonwebtoken.Claims;

import java.io.IOException;
import java.util.Objects;

public class JwtAuthenticationFilter extends OncePerRequestFilter {
    private final JwtTokenProvider tokenProvider;
    private final UserAppRepository userRepository;
    private final AccountAccessService accountAccessService;

    private static final String BEARER_PREFIX = "Bearer ";

    public JwtAuthenticationFilter(JwtTokenProvider tokenProvider, UserAppRepository userRepository, AccountAccessService accountAccessService) {
        this.tokenProvider = tokenProvider;
        this.userRepository = userRepository;
        this.accountAccessService = accountAccessService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain) throws ServletException, IOException {
        String token = getJWTFromRequest(request);

        if (StringUtils.hasText(token)) {
            try {
                authenticateUser(request, token);
            } catch (ExpiredJwtTokenException | InvalidJwtTokenException | UserNotFoundException e) {
                SecurityContextHolder.clearContext();
                logger.debug("JWT authentication failed: " + e.getMessage());
            }
        }
        filterChain.doFilter(request, response);
    }

    private void authenticateUser(HttpServletRequest request, String token) throws ExpiredJwtTokenException, InvalidJwtTokenException, UserNotFoundException {
        Claims claims = tokenProvider.parseClaims(token);
        String email = claims.getSubject();
        UserApp user = userRepository.findByCredentialsEmail(email).orElseThrow(UserNotFoundException::new);
        Long tokenUserId = claims.get("userId", Long.class);
        String tokenCredentialsVersion = claims.get("credentialsVersion", String.class);

        if (!Objects.equals(tokenUserId, user.getId())
                || !Objects.equals(
                tokenCredentialsVersion,
                user.getCredentialsVersion()
        )) {
            throw new InvalidJwtTokenException();
        }

        UsernamePasswordAuthenticationToken authenticationToken =
                new UsernamePasswordAuthenticationToken(
                        user.getEmail(),
                        null,
                        accountAccessService.getAuthorities(user)
                );

        authenticationToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

        SecurityContextHolder.getContext().setAuthentication(authenticationToken);
    }

    private String getJWTFromRequest(HttpServletRequest request) {
        String authorizationHeader = request.getHeader(HttpHeaders.AUTHORIZATION);

        if (StringUtils.hasText(authorizationHeader) && authorizationHeader.startsWith(BEARER_PREFIX)) {
            return authorizationHeader.substring(BEARER_PREFIX.length());
        }

        return null;
    }

}
