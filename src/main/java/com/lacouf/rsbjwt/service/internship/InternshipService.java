package com.lacouf.rsbjwt.service.internship;

import com.lacouf.rsbjwt.exception.internship.*;
import com.lacouf.rsbjwt.model.internship.Internship;
import com.lacouf.rsbjwt.model.session.AcademicSession;
import com.lacouf.rsbjwt.repository.application.InternshipApplicationRepository;
import com.lacouf.rsbjwt.service.dto.request.internship.InternshipRequestDto;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.LocalDate;

@Service
public class InternshipService {
    private final InternshipApplicationRepository internshipApplicationRepository;

    private final Clock clock;

    public InternshipService(InternshipApplicationRepository internshipApplicationRepository, Clock clock) {
        this.internshipApplicationRepository = internshipApplicationRepository;
        this.clock = clock;
    }

    public void validateNewInternship(InternshipRequestDto internshipRequestDto) throws StartDateNotInFutureException, ApplicationDeadlineNotInFutureException, InvalidCompensationException {
        validateStartDateIsInFuture(internshipRequestDto.startDate());
        validateApplicationDeadlineIsInFuture(internshipRequestDto.applicationDeadline());

        validateCompensation(internshipRequestDto.compensationAmount(), internshipRequestDto.compensationNegotiable());
    }

    public void updateDetails(Internship internship, InternshipRequestDto internshipRequestDto, AcademicSession session) throws StartDateNotInFutureException, ApplicationDeadlineNotInFutureException, InvalidCompensationException, InternshipWithApplicationsNotEditableException {
        verifyIfInternshipHasApplications(internship);

        LocalDate startDate = internshipRequestDto.startDate();
        LocalDate applicationDeadline = internshipRequestDto.applicationDeadline();

        if (!startDate.equals(internship.getStartDate())) {
            validateStartDateIsInFuture(startDate);
        }
        if (!applicationDeadline.equals(internship.getApplicationDeadline())) {
            validateApplicationDeadlineIsInFuture(applicationDeadline);
        }

        validateCompensation(internshipRequestDto.compensationAmount(), internshipRequestDto.compensationNegotiable());

        internship.update(
                internshipRequestDto.title(),
                internshipRequestDto.description(),
                internshipRequestDto.requiredSkills(),
                internshipRequestDto.durationInWeeks(),
                internshipRequestDto.location(),
                internshipRequestDto.workMode(),
                internshipRequestDto.startDate(),
                internshipRequestDto.applicationDeadline(),
                internshipRequestDto.compensationAmount(),
                internshipRequestDto.compensationNegotiable(),
                session
        );
    }

    public void verifyIfInternshipCanBeRejected(Internship internship) throws InternshipWithApplicationsNotRejectableException {
        if (internshipApplicationRepository.existsByInternship(internship)) {
            throw new InternshipWithApplicationsNotRejectableException(internship.getId());
        }
    }

    public boolean isUnchanged(Internship internship, InternshipRequestDto internshipRequestDto) {
        return internship.getTitle().equals(internshipRequestDto.title())
                && internship.getDescription().equals(internshipRequestDto.description())
                && internship.getRequiredSkills().equals(internshipRequestDto.requiredSkills())
                && internship.getDurationInWeeks() == internshipRequestDto.durationInWeeks()
                && internship.getLocation().equals(internshipRequestDto.location())
                && internship.getWorkMode() == internshipRequestDto.workMode()
                && internship.getStartDate().equals(internshipRequestDto.startDate())
                && internship.getApplicationDeadline().equals(internshipRequestDto.applicationDeadline())
                && isSameAmount(internship.getCompensationAmount(), internshipRequestDto.compensationAmount())
                && internship.isCompensationNegotiable() == internshipRequestDto.compensationNegotiable();
    }

    private void verifyIfInternshipHasApplications(Internship internship) throws InternshipWithApplicationsNotEditableException {
        if (internshipApplicationRepository.existsByInternship(internship)) {
            throw new InternshipWithApplicationsNotEditableException(internship.getId());
        }
    }

    private void validateStartDateIsInFuture(LocalDate startDate) throws StartDateNotInFutureException {
        if (!isInFuture(startDate)) {
            throw new StartDateNotInFutureException();
        }
    }

    private void validateApplicationDeadlineIsInFuture(LocalDate applicationDeadline) throws ApplicationDeadlineNotInFutureException {
        if (!isInFuture(applicationDeadline)) {
            throw new ApplicationDeadlineNotInFutureException();
        }
    }

    private boolean isInFuture(LocalDate date) {
        return date.isAfter(LocalDate.now(clock));
    }

    private void validateCompensation(BigDecimal amount, boolean negotiable) throws InvalidCompensationException {
        if (amount == null && !negotiable) {
            throw new InvalidCompensationException();
        }
    }

    private boolean isSameAmount(BigDecimal current, BigDecimal requested) {
        return current == null ? requested == null : requested != null && current.compareTo(requested) == 0;
    }
}
