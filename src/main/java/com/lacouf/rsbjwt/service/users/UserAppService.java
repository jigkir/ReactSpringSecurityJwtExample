package com.lacouf.rsbjwt.service.users;

import com.lacouf.rsbjwt.exception.signature.IncorrectSignaturePasswordException;
import com.lacouf.rsbjwt.exception.user.UserAlreadyExistsException;
import com.lacouf.rsbjwt.model.*;
import com.lacouf.rsbjwt.model.auth.Credentials;
import com.lacouf.rsbjwt.model.auth.Role;
import com.lacouf.rsbjwt.model.user.UserApp;
import com.lacouf.rsbjwt.repository.users.UserAppRepository;
import com.lacouf.rsbjwt.security.JwtTokenProvider;
import com.lacouf.rsbjwt.exception.user.UserNotFoundException;
import com.lacouf.rsbjwt.service.dto.request.auth.UserLoginDTO;
import com.lacouf.rsbjwt.service.dto.request.user.UpdateEmailDto;
import com.lacouf.rsbjwt.service.dto.request.user.UpdatePasswordDto;
import com.lacouf.rsbjwt.service.dto.response.user.DisciplineDto;
import com.lacouf.rsbjwt.service.dto.response.auth.JWTAuthResponse;
import com.lacouf.rsbjwt.service.dto.response.user.ProfileResponseDto;
import com.lacouf.rsbjwt.service.dto.response.user.RoleDto;
import com.lacouf.rsbjwt.service.dto.response.user.UserResponseDto;
import com.lacouf.rsbjwt.exception.user.IncorrectCurrentPasswordException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.security.authentication.BadCredentialsException;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class UserAppService {
    private static final String EMAIL_FIELD = "email";
    private static final String PHONE_NUMBER_PATTERN = "^([0-9]{3})([0-9]{3})([0-9]{4})$";
    private static final String PHONE_NUMBER_FORMAT = "$1-$2-$3";

    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final UserAppRepository userAppRepository;
    private final PasswordEncoder passwordEncoder;
    private final AccountAccessService accountAccessService;

    public JWTAuthResponse login(UserLoginDTO userLoginDto) {

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        userLoginDto.email(),
                        userLoginDto.password()
                )
        );

        UserApp user = userAppRepository
                .findByCredentialsEmail(authentication.getName())
                .orElseThrow(() ->
                        new BadCredentialsException("Incorrect email or password")
                );

        accountAccessService.notifyManagersIfAccessIsPending(
                authentication.getName()
        );

        return new JWTAuthResponse(
                jwtTokenProvider.generateToken(authentication, user)
        );
    }

    // Dev Mode only (called from DevController): token for any user, no password
    public JWTAuthResponse devLoginAs(String email) throws UserNotFoundException {

        UserApp user = findUserByEmail(email);

        Authentication authentication =
                new UsernamePasswordAuthenticationToken(
                        user.getEmail(),
                        null,
                        user.getAuthorities()
                );

        accountAccessService.notifyManagersIfAccessIsPending(
                authentication.getName()
        );

        return new JWTAuthResponse(
                jwtTokenProvider.generateToken(authentication, user)
        );
    }

    public UserResponseDto getUserByEmail(String email) throws UserNotFoundException {
        return UserResponseDto.of(findUserByEmail(email));
    }

    public ProfileResponseDto getProfile(String email) throws UserNotFoundException {
        return ProfileResponseDto.of(findUserByEmail(email));
    }

    public UserApp findUserByEmail(String email) throws UserNotFoundException {
        return userAppRepository.findByCredentialsEmail(email).orElseThrow(UserNotFoundException::new);
    }

    // Dev Mode only (called from DevController)
    public List<UserResponseDto> getAllDevUsers() {
        return userAppRepository.findAll().stream()
                .map(UserResponseDto::of)
                .toList();
    }

    public DisciplineDto getAllDisciplines() {
        return DisciplineDto.of(List.of(Discipline.values()));
    }

    public RoleDto getAllRoles() {
        return RoleDto.of(List.of(Role.values()));
    }

    public Credentials createCredentials(String email, String rawPassword, Role role) throws UserAlreadyExistsException {
        verifyIfEmailIsAlreadyUsed(email);

        return Credentials.builder()
                .email(email)
                .password(passwordEncoder.encode(rawPassword))
                .role(role)
                .build();
    }

    public void updateEmail(String email, UpdateEmailDto updateEmailDto) throws UserNotFoundException, UserAlreadyExistsException, IncorrectCurrentPasswordException {
        UserApp user = findUserByEmail(email);
        verifyCurrentPassword(user, updateEmailDto.currentPassword());

        if (user.getEmail().equals(updateEmailDto.newEmail())) {
            return;
        }

        verifyIfEmailIsAlreadyUsed(updateEmailDto.newEmail());

        replaceCredentials(user, updateEmailDto.newEmail(), user.getPassword());
    }

    public void updatePassword(String email, UpdatePasswordDto updatePasswordDto) throws UserNotFoundException, IncorrectCurrentPasswordException {
        UserApp user = findUserByEmail(email);
        verifyCurrentPassword(user, updatePasswordDto.currentPassword());

        replaceCredentials(user, user.getEmail(), passwordEncoder.encode(updatePasswordDto.newPassword()));
    }

    public String formatPhoneNumber(String phoneNumber) {
        return phoneNumber.replaceFirst(PHONE_NUMBER_PATTERN, PHONE_NUMBER_FORMAT);
    }

    public void verifyIfSignaturePasswordIsIncorrect(UserApp user, String rawPassword) throws IncorrectSignaturePasswordException {
        if (!passwordEncoder.matches(rawPassword, user.getPassword())) {
            throw new IncorrectSignaturePasswordException();
        }
    }

    private void verifyIfEmailIsAlreadyUsed(String email) throws UserAlreadyExistsException {
        Optional<UserApp> userApp = userAppRepository.findByCredentialsEmail(email);

        if (userApp.isPresent()) {
            throw new UserAlreadyExistsException(EMAIL_FIELD);
        }
    }

    private void verifyCurrentPassword(
            UserApp user,
            String currentPassword
    ) throws IncorrectCurrentPasswordException {

        if (!passwordEncoder.matches(currentPassword, user.getPassword())) {
            throw new IncorrectCurrentPasswordException();
        }
    }
    
    private void replaceCredentials(UserApp user, String email, String encodedPassword) {
        user.setCredentials(Credentials.builder()
                .email(email)
                .password(encodedPassword)
                .role(user.getRole())
                .build());
        user.invalidateAuthenticationTokens();

        userAppRepository.save(user);
    }
}
