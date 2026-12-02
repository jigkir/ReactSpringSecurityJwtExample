package com.lacouf.rsbjwt.service.dto.request.user;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UpdatePasswordDto(

        @NotBlank
        String currentPassword,

        @NotBlank
        @Size(min = 8, max = 50)
        @Pattern(
                regexp = "^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[!\"#$%&'()*+,\\-./:;<=>?@\\[\\\\\\]^_`{|}~])\\S+$",
                message = "password must contain at least one digit, one lowercase, one uppercase, one special character, and must not contain whitespace"
        )
        String newPassword

) {
}