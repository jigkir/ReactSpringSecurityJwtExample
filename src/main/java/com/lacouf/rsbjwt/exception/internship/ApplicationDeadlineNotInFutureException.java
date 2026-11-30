package com.lacouf.rsbjwt.exception.internship;

import com.lacouf.rsbjwt.exception.APIException;
import org.springframework.http.HttpStatus;

public class ApplicationDeadlineNotInFutureException extends APIException {
    public ApplicationDeadlineNotInFutureException() {
        super(HttpStatus.BAD_REQUEST, "The application deadline must be in the future.");
    }
}
