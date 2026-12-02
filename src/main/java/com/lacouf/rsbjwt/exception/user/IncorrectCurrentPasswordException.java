package com.lacouf.rsbjwt.exception.user;

import com.lacouf.rsbjwt.exception.APIException;
import org.springframework.http.HttpStatus;

public class IncorrectCurrentPasswordException extends APIException {

    public IncorrectCurrentPasswordException() {
        super(HttpStatus.BAD_REQUEST, "Incorrect current password");
    }
}