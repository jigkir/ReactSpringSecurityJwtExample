package com.lacouf.rsbjwt.exception.user;

import com.lacouf.rsbjwt.exception.APIException;
import org.springframework.http.HttpStatus;

public class InvalidJwtTokenException extends APIException {
    public InvalidJwtTokenException() {
        super(HttpStatus.UNAUTHORIZED, "Invalid JWT token");
    }
}
