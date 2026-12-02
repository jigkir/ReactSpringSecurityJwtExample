package com.lacouf.rsbjwt.service.dto.request.user;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.Locale;

public record UpdateEmailDto(

        @NotBlank
        @Size(max = 100)
        @Email(
                regexp = "^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$",
                message = "invalid email format"
        )
        String newEmail,

        @NotBlank
        String currentPassword

) {
    public UpdateEmailDto {
        if (newEmail != null) {
            newEmail = newEmail.trim().toLowerCase(Locale.ROOT);
        }
    }
}