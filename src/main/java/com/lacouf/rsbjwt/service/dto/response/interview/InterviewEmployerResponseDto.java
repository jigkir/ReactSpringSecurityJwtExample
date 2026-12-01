package com.lacouf.rsbjwt.service.dto.response.interview;

import com.fasterxml.jackson.annotation.JsonUnwrapped;
import com.lacouf.rsbjwt.model.application.InternshipApplication;
import com.lacouf.rsbjwt.model.interview.Interview;
import com.lacouf.rsbjwt.model.user.Student;

public record InterviewEmployerResponseDto(
        @JsonUnwrapped InterviewResponseDto interview,
        String studentName,
        String studentEmail
) {
    public static InterviewEmployerResponseDto of(Interview interview) {
        InternshipApplication internshipApplication = interview.getInternshipApplication();
        Student student = internshipApplication.getStudent();

        return new InterviewEmployerResponseDto(InterviewResponseDto.of(interview), student.getFullName(), student.getEmail());
    }
}