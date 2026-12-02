package com.lacouf.rsbjwt.service.dto.response.user;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.lacouf.rsbjwt.model.Discipline;
import com.lacouf.rsbjwt.model.session.AcademicSession;
import com.lacouf.rsbjwt.model.user.Employer;
import com.lacouf.rsbjwt.model.user.Manager;
import com.lacouf.rsbjwt.model.user.Student;
import com.lacouf.rsbjwt.model.user.Teacher;
import com.lacouf.rsbjwt.model.user.UserApp;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record ProfileResponseDto(
        String firstName,
        String lastName,
        String email,
        String role,
        Discipline discipline,
        String studentId,
        String teacherId,
        String companyName,
        String phoneNumber,
        String accessSession
) {
    public static ProfileResponseDto of(UserApp user) {
        return switch (user) {
            case Student student -> withDetails(student, student.getDiscipline(), student.getStudentId(),
                    null, null, null, sessionName(student.getAccessSession()));
            case Teacher teacher -> withDetails(teacher, teacher.getDiscipline(), null,
                    teacher.getTeacherId(), null, null, null);
            case Employer employer -> withDetails(employer, employer.getDiscipline(), null,
                    null, employer.getCompanyName(), employer.getPhoneNumber(), null);
            case Manager manager -> withDetails(manager, null, null,
                    null, null, manager.getPhoneNumber(), null);
            default -> withDetails(user, null, null, null, null, null, null);
        };
    }

    private static ProfileResponseDto withDetails(UserApp user, Discipline discipline, String studentId, String teacherId,
                                                  String companyName, String phoneNumber, String accessSession) {
        return new ProfileResponseDto(user.getFirstName(), user.getLastName(), user.getEmail(), user.getRole().name(),
                discipline, studentId, teacherId, companyName, phoneNumber, accessSession);
    }

    private static String sessionName(AcademicSession session) {
        return session == null ? null : session.getName();
    }
}