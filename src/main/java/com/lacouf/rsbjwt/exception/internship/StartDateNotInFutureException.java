package com.lacouf.rsbjwt.exception.internship;

import com.lacouf.rsbjwt.exception.APIException;
import org.springframework.http.HttpStatus;

public class StartDateNotInFutureException extends APIException {
    public StartDateNotInFutureException() {
        super(HttpStatus.BAD_REQUEST, "The internship start date must be in the future.");
    }
}
