package com.lacouf.rsbjwt.presentation.users;

import com.lacouf.rsbjwt.exception.user.IncorrectCurrentPasswordException;
import com.lacouf.rsbjwt.exception.user.UserAlreadyExistsException;
import com.lacouf.rsbjwt.exception.user.UserNotFoundException;
import com.lacouf.rsbjwt.service.document.DocumentService;
import com.lacouf.rsbjwt.service.dto.request.user.UpdateEmailDto;
import com.lacouf.rsbjwt.service.dto.request.user.UpdatePasswordDto;
import com.lacouf.rsbjwt.service.dto.response.user.*;
import com.lacouf.rsbjwt.service.users.AccountAccessService;
import com.lacouf.rsbjwt.service.users.UserAppService;
import com.lacouf.rsbjwt.service.dto.request.auth.UserLoginDTO;
import com.lacouf.rsbjwt.service.dto.response.auth.JWTAuthResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RequiredArgsConstructor
@RestController
@RequestMapping("/api")
public class UserController {

    private final UserAppService userAppService;
    private final DocumentService documentService;
    private final AccountAccessService accountAccessService;

    @PostMapping("/login")
    public ResponseEntity<JWTAuthResponse> login(@Valid @RequestBody UserLoginDTO userLoginDto) {
        return ResponseEntity.ok(userAppService.login(userLoginDto));
    }

    @GetMapping("/users/current")
    public ResponseEntity<UserResponseDto> getCurrentUser(Authentication authentication) throws UserNotFoundException {
        return ResponseEntity.ok(userAppService.getUserByEmail(authentication.getName()));
    }

    @GetMapping("/users/status")
    public ResponseEntity<AccountStatusResponseDto> getAccountStatus(Authentication authentication) throws UserNotFoundException {
        return ResponseEntity.ok(accountAccessService.getAccountStatus(authentication.getName()));
    }

    @GetMapping("/users/profile")
    public ResponseEntity<ProfileResponseDto> getProfile(Authentication authentication) throws UserNotFoundException {
        return ResponseEntity.ok(userAppService.getProfile(authentication.getName()));
    }

    @PutMapping("/users/profile/email")
    public ResponseEntity<Void> updateEmail(Authentication authentication, @Valid @RequestBody UpdateEmailDto updateEmailDto) throws UserNotFoundException, UserAlreadyExistsException, IncorrectCurrentPasswordException {
        userAppService.updateEmail(authentication.getName(), updateEmailDto);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/users/profile/password")
    public ResponseEntity<Void> updatePassword(Authentication authentication, @Valid @RequestBody UpdatePasswordDto updatePasswordDto) throws UserNotFoundException, IncorrectCurrentPasswordException {
        userAppService.updatePassword(authentication.getName(), updatePasswordDto);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/disciplines")
    public ResponseEntity<DisciplineDto> getAllDisciplines() {
        return ResponseEntity.ok(userAppService.getAllDisciplines());
    }

    @GetMapping("/roles")
    public ResponseEntity<RoleDto> getAllRoles() {
        return ResponseEntity.ok(userAppService.getAllRoles());
    }

    @GetMapping("/max-cv-size")
    public ResponseEntity<Integer> getMaxCVSize() {
        return ResponseEntity.ok(documentService.getMaxFileSize());
    }
}
