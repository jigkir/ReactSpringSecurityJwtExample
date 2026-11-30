package com.lacouf.rsbjwt.exception.user;

import com.lacouf.rsbjwt.exception.APIException;
import org.springframework.http.HttpStatus;

public class ExpiredJwtTokenException extends APIException {
    public ExpiredJwtTokenException() {
        super(HttpStatus.UNAUTHORIZED, "Expired JWT token");
    }
}
