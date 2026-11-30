package com.lacouf.rsbjwt.service.dto.request;

import jakarta.validation.constraints.NotBlank;

public record RejectionDto(
        @NotBlank String comment
) {
    public RejectionDto {
        if (comment != null) comment = comment.trim();
    }
}
