package com.lacouf.rsbjwt.service.users;

import com.lacouf.rsbjwt.exception.application.*;
import com.lacouf.rsbjwt.exception.contract.ApplicationRejectedException;
import com.lacouf.rsbjwt.exception.contract.StudentAlreadyEmployedException;
import com.lacouf.rsbjwt.exception.internship.*;
import com.lacouf.rsbjwt.exception.interview.InterviewAlreadyExistsException;
import com.lacouf.rsbjwt.exception.interview.InterviewCancelledException;
import com.lacouf.rsbjwt.exception.interview.InterviewNotFoundException;
import com.lacouf.rsbjwt.exception.session.AcademicSessionNotFoundException;
import com.lacouf.rsbjwt.model.Discipline;
import com.lacouf.rsbjwt.model.application.EmployerDecision;
import com.lacouf.rsbjwt.model.application.InternshipApplication;
import com.lacouf.rsbjwt.model.application.InternshipApplicationStatus;
import com.lacouf.rsbjwt.model.application.StudentInternshipConsent;
import com.lacouf.rsbjwt.model.document.student.coverletter.CoverLetter;
import com.lacouf.rsbjwt.model.document.student.cv.CV;
import com.lacouf.rsbjwt.model.internship.WorkMode;
import com.lacouf.rsbjwt.model.interview.*;
import com.lacouf.rsbjwt.model.notification.NotificationType;
import com.lacouf.rsbjwt.model.notification.TargetType;
import com.lacouf.rsbjwt.model.session.AcademicSession;
import com.lacouf.rsbjwt.model.session.Season;
import com.lacouf.rsbjwt.model.user.Employer;
import com.lacouf.rsbjwt.model.internship.Internship;
import com.lacouf.rsbjwt.model.ReviewStatus;
import com.lacouf.rsbjwt.model.auth.Credentials;
import com.lacouf.rsbjwt.model.auth.Role;
import com.lacouf.rsbjwt.model.user.Student;
import com.lacouf.rsbjwt.repository.application.InternshipApplicationRepository;
import com.lacouf.rsbjwt.repository.contract.ContractRepository;
import com.lacouf.rsbjwt.repository.interview.InterviewRepository;
import com.lacouf.rsbjwt.repository.users.EmployerRepository;
import com.lacouf.rsbjwt.repository.internship.InternshipRepository;
import com.lacouf.rsbjwt.exception.user.UserAlreadyExistsException;
import com.lacouf.rsbjwt.exception.user.UserNotFoundException;
import com.lacouf.rsbjwt.service.dto.request.interview.InterviewRequestDto;
import com.lacouf.rsbjwt.service.dto.request.signup.EmployerSignUpDto;
import com.lacouf.rsbjwt.service.dto.request.internship.InternshipRequestDto;
import com.lacouf.rsbjwt.service.dto.response.application.ReceivedInternshipApplicationResponseDto;
import com.lacouf.rsbjwt.service.dto.response.document.DocumentFileResponseDto;
import com.lacouf.rsbjwt.service.dto.response.internship.InternshipResponseDto;
import com.lacouf.rsbjwt.service.dto.response.interview.InterviewEmployerResponseDto;
import com.lacouf.rsbjwt.service.dto.response.interview.InterviewResponseDto;
import com.lacouf.rsbjwt.service.dto.response.interview.MeetingTypeDTO;
import com.lacouf.rsbjwt.service.internship.InternshipService;
import com.lacouf.rsbjwt.service.notification.NotificationService;
import com.lacouf.rsbjwt.service.session.AcademicSessionService;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.time.LocalDateTime;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.AdditionalAnswers.answer;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class EmployerServiceTest {

    private EmployerService employerService;

    @Mock
    private ApplicationEventPublisher eventPublisher;

    @Mock
    private NotificationService notificationService;
    @Mock
    private UserAppService userAppService;
    @Mock
    private AcademicSessionService academicSessionService;

    @Mock
    private EmployerRepository employerRepository;
    @Mock
    private InternshipRepository internshipRepository;
    @Mock
    private InternshipApplicationRepository internshipApplicationRepository;
    @Mock
    private InterviewRepository interviewRepository;
    @Mock
    private ContractRepository contractRepository;

    @Captor
    private ArgumentCaptor<Employer> employerArgumentCaptor;
    @Captor
    private ArgumentCaptor<Internship> internshipArgumentCaptor;
    @Captor
    private ArgumentCaptor<Interview> interviewArgumentCaptor;

    private static EmployerSignUpDto employerSignUpDto;
    private static InternshipRequestDto internshipRequestDto;
    private static InternshipRequestDto updatedInternshipRequestDto;

    private static Employer employer;
    private static Internship internship;
    private static AcademicSession currentSession;

    private static final String EMPLOYER_EMAIL = "email@example.com";
    private static final LocalDate START_DATE = LocalDate.now().plusMonths(4);
    private static final LocalDate APPLICATION_DEADLINE = LocalDate.now().plusMonths(2);
    private static final long INTERNSHIP_APPLICATION_ID = 20L;
    private static final String STUDENT_EMAIL = "student@example.com";

    @BeforeAll
    static void setUp() {
        employerSignUpDto = new EmployerSignUpDto("First Name", "Last Name", EMPLOYER_EMAIL, "Test123@", "Company Name", Discipline.COMPUTER_SCIENCE, "5141234567");
        updatedInternshipRequestDto = new InternshipRequestDto("Senior Software Developer", "Develop applications", "Java, Spring", 16, "Montreal", WorkMode.HYBRID, START_DATE, APPLICATION_DEADLINE, new BigDecimal("25.00"), false);

        Credentials credentials = Credentials.builder()
                .email(EMPLOYER_EMAIL)
                .password("Test123@-encoded")
                .role(Role.EMPLOYER)
                .build();

        employer = new Employer("First Name", "Last Name", credentials, "Company Name", Discipline.COMPUTER_SCIENCE, "5141234567");
        employer.setId(1L);

        currentSession = new AcademicSession(Season.WINTER, 2027);
        currentSession.setId(1L);

        internshipRequestDto = new InternshipRequestDto("Software Developer", "Develop applications", "Java, Spring", 16, "Montreal", WorkMode.HYBRID, START_DATE, APPLICATION_DEADLINE, new BigDecimal("25.00"), false);

        internship = createInternship();
    }

    @BeforeEach
    void createEmployerService() {
        InternshipService internshipService = new InternshipService(internshipApplicationRepository, Clock.systemDefaultZone());

        employerService = new EmployerService(eventPublisher, employerRepository, internshipRepository, contractRepository, notificationService, userAppService, internshipApplicationRepository, interviewRepository, internshipService, academicSessionService, Clock.systemDefaultZone());
    }

    @Test
    void shouldSaveEmployer() throws UserAlreadyExistsException {
        // Arrange
        Credentials credentials = Credentials.builder().email(EMPLOYER_EMAIL).password("Test123@-encoded").role(Role.EMPLOYER).build();

        when(userAppService.createCredentials(EMPLOYER_EMAIL, "Test123@", Role.EMPLOYER)).thenReturn(credentials);
        when(userAppService.formatPhoneNumber("5141234567")).thenReturn("514-123-4567");

        when(employerRepository.save(any(Employer.class)))
                .thenAnswer(answer((Employer employer) -> {
                    employer.setId(1L);
                    return employer;
                }));

        // Act
        employerService.save(employerSignUpDto);

        // Assert
        verify(employerRepository).save(employerArgumentCaptor.capture());

        Employer savedEmployer = employerArgumentCaptor.getValue();
        assert (savedEmployer.getFirstName()).equals("First Name");
        assert (savedEmployer.getLastName()).equals("Last Name");
        assert (savedEmployer.getEmail()).equals(EMPLOYER_EMAIL);
        assert (savedEmployer.getPassword()).equals("Test123@-encoded");
        assert (savedEmployer.getCompanyName()).equals("Company Name");
        assert (savedEmployer.getDiscipline()).equals(Discipline.COMPUTER_SCIENCE);
        assert (savedEmployer.getPhoneNumber()).equals("514-123-4567");
    }

    @Test
    void shouldNotifyAllManagersWhenInternshipIsSubmitted() throws Exception {
        // Arrange
        when(employerRepository.findByCredentialsEmail(EMPLOYER_EMAIL)).thenReturn(Optional.of(employer));

        when(internshipRepository.save(any(Internship.class)))
                .thenAnswer(invocation -> {
                    Internship internship = invocation.getArgument(0);
                    ReflectionTestUtils.setField(internship, "id", 10L);
                    return internship;
                });

        // Act
        employerService.saveInternship(internshipRequestDto, EMPLOYER_EMAIL);

        // Assert
        verify(notificationService).notifyManagers(NotificationType.INTERNSHIP_SUBMITTED_FOR_REVIEW, 10L);
    }

    @Test
    void shouldSaveInternshipInTargetSession() throws UserNotFoundException, StartDateNotInFutureException, ApplicationDeadlineNotInFutureException, InvalidCompensationException, InternshipStartDateOutsideTargetSessionException {
        // Arrange
        when(employerRepository.findByCredentialsEmail(EMPLOYER_EMAIL)).thenReturn(Optional.of(employer));
        when(academicSessionService.getTargetSessionContaining(internshipRequestDto.startDate())).thenReturn(currentSession);
        when(internshipRepository.save(any(Internship.class)))
                .thenAnswer(invocation -> {
                    Internship internship = invocation.getArgument(0);
                    ReflectionTestUtils.setField(internship, "id", 10L);
                    return internship;
                });

        // Act
        InternshipResponseDto response = employerService.saveInternship(internshipRequestDto, EMPLOYER_EMAIL);

        // Assert
        verify(internshipRepository).save(internshipArgumentCaptor.capture());

        Internship savedInternship = internshipArgumentCaptor.getValue();

        assert (ReviewStatus.PENDING).equals(savedInternship.getStatus());
        assert !savedInternship.isDeleted();
        assert (employer).equals(savedInternship.getPostedBy());
        assert (currentSession).equals(savedInternship.getSession());
        assert (Long.valueOf(10L)).equals(response.id());
        assert ("Software Developer").equals(response.title());
        assert ("Develop applications").equals(response.description());
        assert ("Java, Spring").equals(response.requiredSkills());
        assert (Integer.valueOf(16)).equals(response.durationInWeeks());
        assert ("Montreal").equals(response.location());
        assert (START_DATE).equals(response.startDate());
        assert (APPLICATION_DEADLINE).equals(response.applicationDeadline());
        assert (new BigDecimal("25.00")).equals(response.compensationAmount());
        assert !response.compensationNegotiable();
        assert (ReviewStatus.PENDING).equals(response.status());
        assert (Long.valueOf(1L)).equals(response.employerId());
    }

    @Test
    void shouldThrowStartDateOutsideTargetSessionWhenStartDateIsOutsideTargetSession() throws InternshipStartDateOutsideTargetSessionException {
        // Arrange
        when(employerRepository.findByCredentialsEmail(EMPLOYER_EMAIL)).thenReturn(Optional.of(employer));
        when(academicSessionService.getTargetSessionContaining(internshipRequestDto.startDate())).thenThrow(new InternshipStartDateOutsideTargetSessionException(currentSession));

        // Act + Assert
        assertThrows(InternshipStartDateOutsideTargetSessionException.class, () -> employerService.saveInternship(internshipRequestDto, EMPLOYER_EMAIL));

        verifyNoInteractions(internshipRepository, notificationService);
    }

    @Test
    void shouldThrowStartDateNotInFutureWhenStartDateIsNotInFuture() {
        // Arrange
        InternshipRequestDto invalidDto = new InternshipRequestDto("Software Developer", "Develop applications", "Java, Spring", 16, "Montreal", WorkMode.HYBRID, LocalDate.now(), APPLICATION_DEADLINE, new BigDecimal("25.00"), false);

        // Act
        StartDateNotInFutureException exception = assertThrows(StartDateNotInFutureException.class, () -> employerService.saveInternship(invalidDto, EMPLOYER_EMAIL));

        // Assert
        assert ("The internship start date must be in the future.").equals(exception.getMessage());

        verifyNoInteractions(employerRepository, internshipRepository, notificationService);
    }

    @Test
    void shouldThrowApplicationDeadlineNotInFutureWhenApplicationDeadlineIsNotInFuture() {
        // Arrange
        InternshipRequestDto invalidDto = new InternshipRequestDto("Software Developer", "Develop applications", "Java, Spring", 16, "Montreal", WorkMode.HYBRID, START_DATE, LocalDate.now().minusDays(1), new BigDecimal("25.00"), false);

        // Act
        ApplicationDeadlineNotInFutureException exception = assertThrows(ApplicationDeadlineNotInFutureException.class, () -> employerService.saveInternship(invalidDto, EMPLOYER_EMAIL));

        // Assert
        assert ("The application deadline must be in the future.").equals(exception.getMessage());

        verifyNoInteractions(employerRepository, internshipRepository, notificationService);
    }

    @Test
    void shouldSoftDeleteInternship() throws Exception {
        // Arrange
        when(internshipRepository.findByIdAndPostedBy_Credentials_EmailAndDeletedFalse(10L, EMPLOYER_EMAIL)).thenReturn(Optional.of(internship));
        when(internshipApplicationRepository.findByInternship(internship)).thenReturn(List.of(receivedInternshipApplication()));

        // Act
        employerService.deleteInternship(10L, EMPLOYER_EMAIL);

        // Assert
        assert internship.isDeleted();

        verify(internshipRepository).save(internship);
        verify(notificationService).closeNotificationsOfTarget(TargetType.INTERNSHIP_OFFER, 10L);
        verify(notificationService).closeNotificationsOfType(NotificationType.NEW_INTERNSHIP_APPLICATION, INTERNSHIP_APPLICATION_ID);
    }

    @Test
    void shouldThrowInternshipWithContractNotDeletableWhenEmployerDeletesInternshipWithContract() {
        // Arrange
        when(internshipRepository.findByIdAndPostedBy_Credentials_EmailAndDeletedFalse(10L, EMPLOYER_EMAIL)).thenReturn(Optional.of(internship));
        when(contractRepository.existsByInternship(internship)).thenReturn(true);

        // Act + Assert
        assertThrows(InternshipWithContractNotDeletableException.class, () -> employerService.deleteInternship(10L, EMPLOYER_EMAIL));

        verify(internshipRepository, never()).save(any(Internship.class));
        verifyNoInteractions(notificationService, interviewRepository);
    }

    @Test
    void shouldCloseInternshipOfferedNotificationsWhenInternshipIsDeleted() throws Exception {
        // Arrange
        InternshipApplication secondApplication = receivedInternshipApplication();
        secondApplication.setId(21L);

        when(internshipRepository.findByIdAndPostedBy_Credentials_EmailAndDeletedFalse(10L, EMPLOYER_EMAIL)).thenReturn(Optional.of(internship));
        when(internshipApplicationRepository.findByInternship(internship)).thenReturn(List.of(receivedInternshipApplication(), secondApplication));

        // Act
        employerService.deleteInternship(10L, EMPLOYER_EMAIL);

        // Assert
        verify(notificationService).closeNotificationsOfType(NotificationType.INTERNSHIP_OFFERED, INTERNSHIP_APPLICATION_ID);
        verify(notificationService).closeNotificationsOfType(NotificationType.INTERNSHIP_OFFERED, 21L);
    }

    @Test
    void shouldNotCloseInternshipOfferedNotificationsWhenDeletedInternshipHasNoApplication() throws Exception {
        // Arrange
        when(internshipRepository.findByIdAndPostedBy_Credentials_EmailAndDeletedFalse(10L, EMPLOYER_EMAIL)).thenReturn(Optional.of(internship));
        when(internshipApplicationRepository.findByInternship(internship)).thenReturn(List.of());

        // Act
        employerService.deleteInternship(10L, EMPLOYER_EMAIL);

        // Assert
        verify(notificationService, never()).closeNotificationsOfType(eq(NotificationType.INTERNSHIP_OFFERED), anyLong());
    }

    @Test
    void shouldReturnInternshipsOfEmployer() throws AcademicSessionNotFoundException {
        // Arrange
        when(academicSessionService.findSessionOrCurrent(null)).thenReturn(currentSession);
        when(internshipRepository.findByPostedBy_Credentials_EmailAndSessionAndDeletedIsFalse(EMPLOYER_EMAIL, currentSession))
                .thenReturn(List.of(internship));

        // Act
        List<InternshipResponseDto> response = employerService.getInternshipsOfEmployer(EMPLOYER_EMAIL, null, null);

        // Assert
        assert (Integer.valueOf(1)).equals(response.size());
        assert (Long.valueOf(10L)).equals(response.getFirst().id());
        assert ("Software Developer").equals(response.getFirst().title());
        assert (Long.valueOf(1L)).equals(response.getFirst().employerId());
    }


    @Test
    void shouldReturnInternshipsOfChosenSessionWhenSessionIsGiven() throws AcademicSessionNotFoundException {
        // Arrange
        AcademicSession pastSession = new AcademicSession(Season.WINTER, 2026);
        pastSession.setId(2L);

        when(academicSessionService.findSessionOrCurrent(2L)).thenReturn(pastSession);
        when(internshipRepository.findByPostedBy_Credentials_EmailAndSessionAndDeletedIsFalse(EMPLOYER_EMAIL, pastSession)).thenReturn(List.of());

        // Act
        List<InternshipResponseDto> response = employerService.getInternshipsOfEmployer(EMPLOYER_EMAIL, 2L, null);

        // Assert
        assert response.isEmpty();
    }

    @Test
    void shouldThrowInvalidCompensationWhenAmountIsMissingAndNotNegotiable() {
        // Arrange
        InternshipRequestDto invalidDto = new InternshipRequestDto("Software Developer", "Develop applications", "Java, Spring", 16, "Montreal", WorkMode.HYBRID, START_DATE, APPLICATION_DEADLINE, null, false);

        assertThrows(InvalidCompensationException.class, () -> employerService.saveInternship(invalidDto, EMPLOYER_EMAIL));

        verifyNoInteractions(employerRepository, internshipRepository, notificationService);
    }

    @Test
    void shouldSaveInternshipWithoutAmountWhenNegotiable() throws Exception {
        // Arrange
        InternshipRequestDto negotiableDto = new InternshipRequestDto("Software Developer", "Develop applications", "Java, Spring", 16, "Montreal", WorkMode.HYBRID, START_DATE, APPLICATION_DEADLINE, null, true);

        when(employerRepository.findByCredentialsEmail(EMPLOYER_EMAIL)).thenReturn(Optional.of(employer));
        when(internshipRepository.save(any(Internship.class))).thenAnswer(invocation -> {
            Internship saved = invocation.getArgument(0);
            ReflectionTestUtils.setField(saved, "id", 10L);
            return saved;
        });

        // Act
        InternshipResponseDto response = employerService.saveInternship(negotiableDto, EMPLOYER_EMAIL);

        // Assert
        assert (response.compensationAmount() == null);
        assert response.compensationNegotiable();

        verify(internshipRepository).save(any(Internship.class));
    }

    @Test
    void shouldUpdateInternship() throws Exception {
        // Arrange
        Internship approvedInternship = createInternship();
        approvedInternship.approve();

        when(internshipRepository.findByIdAndPostedBy_Credentials_EmailAndDeletedFalse(10L, EMPLOYER_EMAIL))
                .thenReturn(Optional.of(approvedInternship));

        // Act
        InternshipResponseDto response = employerService.updateInternship(10L, updatedInternshipRequestDto, EMPLOYER_EMAIL);

        // Assert
        assertEquals(10L, response.id());
        assertEquals("Senior Software Developer", response.title());
        assertEquals(ReviewStatus.PENDING, response.status());

        verify(notificationService).closeNotificationsOfTarget(TargetType.INTERNSHIP_OFFER, 10L);
        verify(internshipRepository).save(approvedInternship);
        verify(notificationService).notifyManagers(NotificationType.INTERNSHIP_SUBMITTED_FOR_REVIEW, 10L);
    }

    @Test
    void shouldKeepInternshipStatusWhenUpdateHasNoChanges() throws Exception {
        // Arrange
        Internship approvedInternship = createInternship();
        approvedInternship.approve();

        when(internshipRepository.findByIdAndPostedBy_Credentials_EmailAndDeletedFalse(10L, EMPLOYER_EMAIL))
                .thenReturn(Optional.of(approvedInternship));

        // Act
        InternshipResponseDto response = employerService.updateInternship(10L, internshipRequestDto, EMPLOYER_EMAIL);

        // Assert
        assertEquals(ReviewStatus.APPROVED, response.status());

        verify(internshipRepository, never()).save(any(Internship.class));
        verifyNoInteractions(notificationService);
    }

    @Test
    void shouldThrowPastSessionInternshipNotEditableWhenEmployerUpdatesPastInternship() throws Exception {
        // Arrange
        when(internshipRepository.findByIdAndPostedBy_Credentials_EmailAndDeletedFalse(10L, EMPLOYER_EMAIL)).thenReturn(Optional.of(internship));
        when(academicSessionService.getTargetSessionForUpdate(internship.getSession(), updatedInternshipRequestDto.startDate())).thenThrow(new PastSessionInternshipNotEditableException(currentSession));

        // Act + Assert
        assertThrows(PastSessionInternshipNotEditableException.class, () -> employerService.updateInternship(10L, updatedInternshipRequestDto, EMPLOYER_EMAIL));

        verify(internshipRepository, never()).save(any(Internship.class));
    }

    @Test
    void shouldThrowInternshipWithApplicationsNotEditableWhenEmployerUpdatesInternshipWithApplications() {
        // Arrange
        when(internshipRepository.findByIdAndPostedBy_Credentials_EmailAndDeletedFalse(10L, EMPLOYER_EMAIL)).thenReturn(Optional.of(internship));
        when(internshipApplicationRepository.existsByInternship(internship)).thenReturn(true);

        // Act + Assert
        assertThrows(InternshipWithApplicationsNotEditableException.class, () -> employerService.updateInternship(10L, updatedInternshipRequestDto, EMPLOYER_EMAIL));

        verify(internshipRepository, never()).save(any(Internship.class));
    }

    @Test
    void shouldReturnReceivedInternshipApplicationsWhenEmployerHasApplications() throws AcademicSessionNotFoundException {
        // Arrange
        when(academicSessionService.findSessionOrCurrent(null)).thenReturn(currentSession);
        when(internshipApplicationRepository.findByInternship_PostedBy_Credentials_EmailAndInternship_SessionAndInternship_DeletedFalse(EMPLOYER_EMAIL, currentSession)).thenReturn(List.of(receivedInternshipApplication()));

        // Act
        List<ReceivedInternshipApplicationResponseDto> internshipApplications = employerService.getReceivedInternshipApplications(EMPLOYER_EMAIL, null);

        // Assert
        ReceivedInternshipApplicationResponseDto internshipApplication = internshipApplications.getFirst();

        assert (Integer.valueOf(1)).equals(internshipApplications.size());
        assert (Long.valueOf(10L)).equals(internshipApplication.internshipId());
        assert (STUDENT_EMAIL).equals(internshipApplication.student().email());
        assert (Discipline.COMPUTER_SCIENCE).equals(internshipApplication.student().discipline());
        assert (InternshipApplicationStatus.UNREAD).equals(internshipApplication.internshipApplicationStatus());
    }

    @Test
    void shouldReturnCoverLetterWhenApplicationHasOne() throws Exception {
        // Arrange
        CoverLetter coverLetter = new CoverLetter();
        coverLetter.setId(7L);
        coverLetter.setFileName("lettre.pdf");

        InternshipApplication internshipApplication = receivedInternshipApplication();
        internshipApplication.attachDocuments(coverLetter, null);

        when(internshipApplicationRepository.findByIdAndInternship_PostedBy_Credentials_EmailAndInternship_DeletedFalse(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL))
                .thenReturn(Optional.of(internshipApplication));

        // Act
        DocumentFileResponseDto coverLetterFile = employerService.getReceivedInternshipApplicationCoverLetter(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL);

        // Assert
        assert ("lettre.pdf").equals(coverLetterFile.fileName());
    }

    @Test
    void shouldThrowApplicationDocumentNotFoundWhenApplicationHasNoAcademicTranscript() {
        // Arrange
        when(internshipApplicationRepository.findByIdAndInternship_PostedBy_Credentials_EmailAndInternship_DeletedFalse(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL))
                .thenReturn(Optional.of(receivedInternshipApplication()));

        // Act + Assert
        assertThrows(ApplicationDocumentNotFoundException.class, () -> employerService.getReceivedInternshipApplicationAcademicTranscript(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL));
    }

    @Test
    void shouldMarkApplicationAsReadWhenEmployerOpensCv() throws InternshipApplicationNotFoundException {
        // Arrange
        InternshipApplication internshipApplication = receivedInternshipApplication();

        when(internshipApplicationRepository.findByIdAndInternship_PostedBy_Credentials_EmailAndInternship_DeletedFalse(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL))
                .thenReturn(Optional.of(internshipApplication));

        // Act
        DocumentFileResponseDto cv = employerService.openReceivedInternshipApplicationCv(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL);

        // Assert
        assert (InternshipApplicationStatus.READ).equals(internshipApplication.getInternshipApplicationStatus());
        assert ("cv.pdf").equals(cv.fileName());

        verify(internshipApplicationRepository).save(internshipApplication);
        verify(notificationService).closeNotificationsOfType(NotificationType.NEW_INTERNSHIP_APPLICATION, INTERNSHIP_APPLICATION_ID);
    }

    @Test
    void shouldCountReceivedInternshipApplicationsOfEachInternshipWhenEmployerHasApplications() {
        // Arrange
        when(internshipApplicationRepository.findByInternship_PostedBy_Credentials_EmailAndInternship_DeletedFalse(EMPLOYER_EMAIL))
                .thenReturn(List.of(receivedInternshipApplication(), receivedInternshipApplication()));

        // Act
        Map<Long, Long> counts = employerService.countReceivedInternshipApplicationsByInternship(EMPLOYER_EMAIL);

        // Assert
        assert (Map.of(10L, 2L)).equals(counts);
    }

    @Test
    void shouldNotCountApplicationOfStudentHiredElsewhere() {
        // Arrange
        InternshipApplication applicationOfHiredStudent = receivedInternshipApplication();
        applicationOfHiredStudent.getStudent().markAsEmployed();

        when(internshipApplicationRepository.findByInternship_PostedBy_Credentials_EmailAndInternship_DeletedFalse(EMPLOYER_EMAIL))
                .thenReturn(List.of(receivedInternshipApplication(), applicationOfHiredStudent));

        // Act
        Map<Long, Long> counts = employerService.countReceivedInternshipApplicationsByInternship(EMPLOYER_EMAIL);

        // Assert
        assert (Map.of(10L, 1L)).equals(counts);
    }

    @Test
    void shouldReturnIdsOfInternshipsWithApplicationsWhenEmployerHasApplications() {
        // Arrange
        when(internshipApplicationRepository.findInternshipIdsOfEmployer(EMPLOYER_EMAIL)).thenReturn(Set.of(10L));

        // Act
        Set<Long> internshipIds = employerService.getInternshipIdsWithApplications(EMPLOYER_EMAIL);

        // Assert
        assert (Set.of(10L)).equals(internshipIds);
    }

    @Test
    void shouldReturnIdsOfInternshipsWithContractWhenEmployerHasContracts() {
        // Arrange
        when(contractRepository.findInternshipIdsOfEmployer(EMPLOYER_EMAIL)).thenReturn(Set.of(10L));

        // Act
        Set<Long> internshipIds = employerService.getInternshipIdsWithContract(EMPLOYER_EMAIL);

        // Assert
        assert (Set.of(10L)).equals(internshipIds);
    }

    @Test
    void shouldCreateInterview() throws Exception {
        // Arrange
        LocalDateTime interviewDate = LocalDateTime.now().plusDays(7);
        InternshipApplication internshipApplication = receivedInternshipApplication();

        when(internshipApplicationRepository.findByIdAndInternship_PostedBy_Credentials_EmailAndInternship_DeletedFalse(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL))
                .thenReturn(Optional.of(internshipApplication));
        when(interviewRepository.save(any(Interview.class))).thenAnswer(invocation -> {
            Interview saved = invocation.getArgument(0);
            saved.setId(30L);
            return saved;
        });

        // Act
        employerService.createInterview(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL, new InterviewRequestDto("Please come to our office", interviewDate, MeetingType.IN_PERSON, "123 Main St", "2124567273"));

        // Assert
        verify(interviewRepository).save(interviewArgumentCaptor.capture());

        Interview savedInterview = interviewArgumentCaptor.getValue();
        assert (employer).equals(savedInterview.getEmployer());
        assert (internshipApplication).equals(savedInterview.getInternshipApplication());
        assert ("Please come to our office").equals(savedInterview.getMessage());
        assert (interviewDate).equals(savedInterview.getInterviewDate());
        assert (StudentDecision.PENDING).equals(savedInterview.getStudentDecision());
        assert (InterviewStatus.SCHEDULED).equals(savedInterview.getInterviewStatus());
        assert (EmployerDecision.INTERVIEW_OFFERED).equals(savedInterview.getInternshipApplication().getEmployerDecision());

        verify(internshipApplicationRepository).save(internshipApplication);
    }

    @Test
    void shouldThrowWhenCreatingInterviewForUnknownApplication() {
        // Arrange
        when(internshipApplicationRepository.findByIdAndInternship_PostedBy_Credentials_EmailAndInternship_DeletedFalse(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL))
                .thenReturn(Optional.empty());

        // Act + Assert
        assertThrows(InternshipApplicationNotFoundException.class,
                () -> employerService.createInterview(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL, new InterviewRequestDto("Message", LocalDateTime.now().plusDays(7), MeetingType.IN_PERSON, "123 Main St", "2124567273")));

        verifyNoInteractions(interviewRepository);
    }

    @Test
    void shouldReturnInterviewsOfEmployer() {
        // Arrange
        LocalDateTime interviewDate = LocalDateTime.now().plusDays(7);
        Interview interview = new Interview(employer, receivedInternshipApplication(), "2124567273", "Please come to our office", interviewDate, MeetingType.IN_PERSON, "123 Main St");
        interview.setId(30L);

        when(interviewRepository.findByEmployer_Credentials_EmailAndInternshipApplication_Internship_DeletedFalse(EMPLOYER_EMAIL))
                .thenReturn(List.of(interview));
        // Act
        List<InterviewEmployerResponseDto> response = employerService.getInterviewsOfEmployer(EMPLOYER_EMAIL);

        // Assert
        assert (Integer.valueOf(1)).equals(response.size());

        InterviewEmployerResponseDto first = response.getFirst();
        InterviewResponseDto firstInterview = first.interview();

        assert (Long.valueOf(30L)).equals(firstInterview.id());
        assert ("Jane Doe").equals(first.studentName());
        assert STUDENT_EMAIL.equals(first.studentEmail());
        assert ("Software Developer").equals(firstInterview.internshipTitle());
        assert ("Please come to our office").equals(firstInterview.message());
        assert ("PENDING").equals(firstInterview.studentDecision());
        assert (interviewDate.toString()).equals(firstInterview.interviewDate());
    }

    @Test
    void shouldReturnMeetingTypes() {
        // Act
        MeetingTypeDTO result = employerService.getMeetingTypes();

        // Assert
        assertEquals(List.of("ONLINE", "IN_PERSON", "PHONE"), result.meetingTypes());
    }

    @Test
    void shouldUpdateInterview() throws Exception {
        // Arrange
        Interview interview = new Interview(employer, receivedInternshipApplication(), "2124567273", "Old message", LocalDateTime.now().plusDays(3), MeetingType.ONLINE, "old-link");
        interview.setId(30L);

        LocalDateTime newDate = LocalDateTime.now().plusDays(10);

        when(interviewRepository.findByIdAndEmployer_Credentials_Email(30L, EMPLOYER_EMAIL)).thenReturn(Optional.of(interview));

        // Act
        InterviewEmployerResponseDto response = employerService.updateInterview(30L, EMPLOYER_EMAIL, new InterviewRequestDto("New message", newDate, MeetingType.IN_PERSON, "123 Main St", "2124567273"));

        // Assert
        assertEquals("New message", interview.getMessage());
        assertEquals(newDate, interview.getInterviewDate());
        assertEquals(MeetingType.IN_PERSON, interview.getMeetingType());
        assertEquals("123 Main St", interview.getMeetingDetails());
        assertEquals(StudentDecision.PENDING, interview.getStudentDecision());

        assertEquals(30L, response.interview().id());
        assertEquals("New message", response.interview().message());
        assertEquals(newDate.toString(), response.interview().interviewDate());

        verify(interviewRepository).save(interview);
    }

    @Test
    void shouldKeepStudentDecisionWhenInterviewIsSavedWithoutChanges() throws Exception {
        // Arrange
        LocalDateTime interviewDate = LocalDateTime.now().plusDays(3).withNano(0);
        Interview interview = new Interview(employer, receivedInternshipApplication(), null, "Message", interviewDate, MeetingType.ONLINE, "meet-link");
        interview.setId(30L);
        interview.setStudentDecision(StudentDecision.ACCEPTED);

        when(interviewRepository.findByIdAndEmployer_Credentials_Email(30L, EMPLOYER_EMAIL)).thenReturn(Optional.of(interview));

        // Act
        employerService.updateInterview(30L, EMPLOYER_EMAIL, new InterviewRequestDto("Message", interviewDate, MeetingType.ONLINE, "meet-link", null));

        // Assert
        assert (StudentDecision.ACCEPTED).equals(interview.getStudentDecision());

        verify(interviewRepository, never()).save(any(Interview.class));
        verifyNoInteractions(notificationService);
    }

    @Test
    void shouldThrowWhenUpdatingUnknownInterview() {
        // Arrange
        when(interviewRepository.findByIdAndEmployer_Credentials_Email(30L, EMPLOYER_EMAIL)).thenReturn(Optional.empty());

        // Act + Assert
        assertThrows(InterviewNotFoundException.class,
                () -> employerService.updateInterview(30L, EMPLOYER_EMAIL, new InterviewRequestDto("Message", LocalDateTime.now().plusDays(7), MeetingType.IN_PERSON, "123 Main St", "2124567273")));

        verify(interviewRepository, never()).save(any(Interview.class));
    }

    @Test
    void shouldThrowWhenCreatingInterviewForRejectedApplication() {
        // Arrange
        InternshipApplication internshipApplication = receivedInternshipApplication();
        internshipApplication.updateEmployerDecision(EmployerDecision.REJECTED);

        when(internshipApplicationRepository.findByIdAndInternship_PostedBy_Credentials_EmailAndInternship_DeletedFalse(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL))
                .thenReturn(Optional.of(internshipApplication));

        // Act + Assert
        assertThrows(ApplicationRejectedException.class,
                () -> employerService.createInterview(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL, new InterviewRequestDto("Message", LocalDateTime.now().plusDays(7), MeetingType.IN_PERSON, "123 Main St", "2124567273")));

        verify(interviewRepository, never()).save(any(Interview.class));
    }

    @Test
    void shouldThrowStudentAlreadyEmployedWhenCreatingInterviewForEmployedStudent() {
        // Arrange
        InternshipApplication internshipApplication = receivedInternshipApplication();
        Student student = internshipApplication.getStudent();

        student.markAsEmployed();

        when(internshipApplicationRepository.findByIdAndInternship_PostedBy_Credentials_EmailAndInternship_DeletedFalse(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL))
                .thenReturn(Optional.of(internshipApplication));

        // Act + Assert
        assertThrows(StudentAlreadyEmployedException.class,
                () -> employerService.createInterview(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL, new InterviewRequestDto("Message", LocalDateTime.now().plusDays(7), MeetingType.IN_PERSON, "123 Main St", "2124567273")));

        verify(interviewRepository, never()).save(any(Interview.class));
        verifyNoInteractions(notificationService);
    }

    @Test
    void shouldThrowWhenCreatingInterviewThatAlreadyExistsAndIsScheduled() {
        // Arrange
        InternshipApplication internshipApplication = receivedInternshipApplication();

        when(internshipApplicationRepository.findByIdAndInternship_PostedBy_Credentials_EmailAndInternship_DeletedFalse(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL))
                .thenReturn(Optional.of(internshipApplication));
        when(interviewRepository.existsByInternshipApplicationAndInterviewStatus(internshipApplication, InterviewStatus.SCHEDULED)).thenReturn(true);

        // Act + Assert
        assertThrows(InterviewAlreadyExistsException.class,
                () -> employerService.createInterview(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL, new InterviewRequestDto("Message", LocalDateTime.now().plusDays(7), MeetingType.IN_PERSON, "123 Main St", "2124567273")));

        verify(interviewRepository, never()).save(any(Interview.class));
    }

    @Test
    void shouldRejectApplicationWithoutInterview() throws Exception {
        // Arrange
        InternshipApplication internshipApplication = receivedInternshipApplication();

        when(internshipApplicationRepository.findByIdAndInternship_PostedBy_Credentials_EmailAndInternship_DeletedFalse(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL))
                .thenReturn(Optional.of(internshipApplication));
        when(interviewRepository.findByInternshipApplication(internshipApplication)).thenReturn(List.of());

        // Act
        employerService.rejectInternshipApplication(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL);

        // Assert
        assertEquals(EmployerDecision.REJECTED, internshipApplication.getEmployerDecision());

        verify(internshipApplicationRepository).save(internshipApplication);
        verify(interviewRepository, never()).save(any(Interview.class));
    }

    @Test
    void shouldCancelInterviewWhenApplicationIsRejected() throws Exception {
        // Arrange
        InternshipApplication internshipApplication = receivedInternshipApplication();
        Interview interview = new Interview(employer, internshipApplication, "2124567273", "Message", LocalDateTime.now().plusDays(7), MeetingType.ONLINE, "link");
        interview.setId(30L);

        when(internshipApplicationRepository.findByIdAndInternship_PostedBy_Credentials_EmailAndInternship_DeletedFalse(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL))
                .thenReturn(Optional.of(internshipApplication));
        when(interviewRepository.findByInternshipApplication(internshipApplication)).thenReturn(List.of(interview));

        // Act
        employerService.rejectInternshipApplication(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL);

        // Assert
        assertEquals(EmployerDecision.REJECTED, internshipApplication.getEmployerDecision());
        assertEquals(InterviewStatus.CANCELLED, interview.getInterviewStatus());
        assertEquals(InterviewCancellationReason.CANCELLED_BY_EMPLOYER, interview.getCancellationReason());

        verify(interviewRepository).save(interview);
        verify(internshipApplicationRepository).save(internshipApplication);
        verify(notificationService).closeNotificationsOfTarget(TargetType.INTERVIEW, 30L);
    }

    @Test
    void shouldThrowWhenRejectingUnknownApplication() {
        // Arrange
        when(internshipApplicationRepository.findByIdAndInternship_PostedBy_Credentials_EmailAndInternship_DeletedFalse(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL))
                .thenReturn(Optional.empty());

        // Act + Assert
        assertThrows(InternshipApplicationNotFoundException.class,
                () -> employerService.rejectInternshipApplication(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL));

        verifyNoInteractions(interviewRepository);
    }

    @Test
    void shouldCancelInterview() throws Exception {
        // Arrange
        Interview interview = new Interview(employer, receivedInternshipApplication(), "2124567273", "Message", LocalDateTime.now().plusDays(7), MeetingType.ONLINE, "link");
        interview.setId(30L);

        when(interviewRepository.findByIdAndEmployer_Credentials_Email(30L, EMPLOYER_EMAIL)).thenReturn(Optional.of(interview));

        // Act
        InterviewEmployerResponseDto response = employerService.cancelInterview(30L, EMPLOYER_EMAIL);

        // Assert
        assertEquals(InterviewStatus.CANCELLED, interview.getInterviewStatus());
        assertEquals(30L, response.interview().id());

        verify(interviewRepository).save(interview);
        verify(notificationService).closeNotificationsOfTarget(TargetType.INTERVIEW, 30L);
    }

    @Test
    void shouldThrowWhenCancellingUnknownInterview() {
        // Arrange
        when(interviewRepository.findByIdAndEmployer_Credentials_Email(30L, EMPLOYER_EMAIL)).thenReturn(Optional.empty());

        // Act + Assert
        assertThrows(InterviewNotFoundException.class, () -> employerService.cancelInterview(30L, EMPLOYER_EMAIL));

        verify(interviewRepository, never()).save(any(Interview.class));
    }

    @Test
    void shouldThrowWhenCancellingAlreadyCancelledInterview() {
        // Arrange
        Interview interview = new Interview(employer, receivedInternshipApplication(), "2124567273", "Message", LocalDateTime.now().plusDays(7), MeetingType.ONLINE, "link");
        interview.cancel(InterviewCancellationReason.CANCELLED_BY_EMPLOYER);

        when(interviewRepository.findByIdAndEmployer_Credentials_Email(30L, EMPLOYER_EMAIL)).thenReturn(Optional.of(interview));

        // Act + Assert
        assertThrows(InterviewCancelledException.class, () -> employerService.cancelInterview(30L, EMPLOYER_EMAIL));

        verify(interviewRepository, never()).save(any(Interview.class));
    }

    @Test
    void shouldThrowWhenUpdatingCancelledInterview() {
        // Arrange
        Interview interview = new Interview(employer, receivedInternshipApplication(), "2124567273", "Message", LocalDateTime.now().plusDays(7), MeetingType.ONLINE, "link");
        interview.cancel(InterviewCancellationReason.CANCELLED_BY_EMPLOYER);

        when(interviewRepository.findByIdAndEmployer_Credentials_Email(30L, EMPLOYER_EMAIL)).thenReturn(Optional.of(interview));

        // Act + Assert
        assertThrows(InterviewCancelledException.class,
                () -> employerService.updateInterview(30L, EMPLOYER_EMAIL, new InterviewRequestDto("New", LocalDateTime.now().plusDays(10), MeetingType.IN_PERSON, "123 Main St", "2124567273")));

        assertEquals("Message", interview.getMessage());
        verify(interviewRepository, never()).save(any(Interview.class));
    }

    @Test
    void shouldCancelInterviewsWhenInternshipIsDeleted() throws Exception {
        // Arrange
        Interview interview = new Interview(employer, receivedInternshipApplication(), "2124567273", "Message", LocalDateTime.now().plusDays(7), MeetingType.ONLINE, "link");
        interview.setId(30L);

        when(internshipRepository.findByIdAndPostedBy_Credentials_EmailAndDeletedFalse(10L, EMPLOYER_EMAIL)).thenReturn(Optional.of(internship));
        when(interviewRepository.findByInternshipApplication_Internship(internship)).thenReturn(List.of(interview));

        // Act
        employerService.deleteInternship(10L, EMPLOYER_EMAIL);

        // Assert
        assertEquals(InterviewStatus.CANCELLED, interview.getInterviewStatus());

        verify(interviewRepository).save(interview);
        verify(notificationService).closeNotificationsOfTarget(TargetType.INTERVIEW, 30L);
    }

    @Test
    void shouldAcceptInternshipApplication() throws Exception {
        // Arrange
        InternshipApplication internshipApplication = receivedInternshipApplication();

        when(internshipApplicationRepository.findByIdAndInternship_PostedBy_Credentials_EmailAndInternship_DeletedFalse(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL))
                .thenReturn(Optional.of(internshipApplication));

        // Act
        employerService.acceptInternshipApplicationForInterview(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL);

        // Assert
        assertEquals(EmployerDecision.ACCEPTED, internshipApplication.getEmployerDecision());

        verify(internshipApplicationRepository).save(internshipApplication);
    }

    @Test
    void shouldReturnInterviewsOfEmployerForSpecificApplication() throws InternshipApplicationNotFoundException {
        // Arrange
        LocalDateTime interviewDate = LocalDateTime.now().plusDays(7);
        InternshipApplication internshipApplication = receivedInternshipApplication();
        Interview interview = new Interview(employer, internshipApplication, "2124567273", "Please come to our office", interviewDate, MeetingType.IN_PERSON, "123 Main St");
        interview.setId(30L);

        when(internshipApplicationRepository.findByIdAndInternship_PostedBy_Credentials_EmailAndInternship_DeletedFalse(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL))
                .thenReturn(Optional.of(internshipApplication));
        when(interviewRepository.findByInternshipApplication(internshipApplication))
                .thenReturn(List.of(interview));

        // Act
        List<InterviewEmployerResponseDto> response = employerService.getInterviewsByApplicationId(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL);

        // Assert
        assertEquals(1, response.size());

        InterviewEmployerResponseDto first = response.getFirst();
        InterviewResponseDto firstInterview = first.interview();

        assertEquals(30L, firstInterview.id());
        assertEquals("Jane Doe", first.studentName());
        assertEquals(STUDENT_EMAIL, first.studentEmail());
        assertEquals("Software Developer", firstInterview.internshipTitle());
        assertEquals("Please come to our office", firstInterview.message());
        assertEquals("PENDING", firstInterview.studentDecision());
        assertEquals(interviewDate.toString(), firstInterview.interviewDate());
    }

    // ---------- Interview notifications ----------

    @Test
    void shouldNotifyStudentWhenInterviewIsCreated() throws Exception {
        // Arrange
        InternshipApplication internshipApplication = receivedInternshipApplication();

        when(internshipApplicationRepository.findByIdAndInternship_PostedBy_Credentials_EmailAndInternship_DeletedFalse(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL))
                .thenReturn(Optional.of(internshipApplication));
        when(interviewRepository.save(any(Interview.class))).thenAnswer(invocation -> {
            Interview saved = invocation.getArgument(0);
            saved.setId(30L);
            return saved;
        });

        // Act
        employerService.createInterview(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL, new InterviewRequestDto("Please come to our office", LocalDateTime.now().plusDays(7), MeetingType.IN_PERSON, "123 Main St", "2124567273"));

        // Assert: only the student concerned is notified, and only once
        verify(notificationService).notifyIfAbsent(NotificationType.INTERVIEW_CONVOCATION, 30L, internshipApplication.getStudent());
        verifyNoMoreInteractions(notificationService);
    }

    @Test
    void shouldNotNotifyStudentWhenInterviewCannotBeCreatedForRejectedApplication() {
        // Arrange
        InternshipApplication internshipApplication = receivedInternshipApplication();
        internshipApplication.updateEmployerDecision(EmployerDecision.REJECTED);

        when(internshipApplicationRepository.findByIdAndInternship_PostedBy_Credentials_EmailAndInternship_DeletedFalse(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL))
                .thenReturn(Optional.of(internshipApplication));

        // Act + Assert
        assertThrows(ApplicationRejectedException.class,
                () -> employerService.createInterview(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL, new InterviewRequestDto("Message", LocalDateTime.now().plusDays(7), MeetingType.IN_PERSON, "123 Main St", "2124567273")));

        verifyNoInteractions(notificationService);
    }

    @Test
    void shouldNotNotifyStudentWhenInterviewAlreadyExistsForApplication() {
        // Arrange
        InternshipApplication internshipApplication = receivedInternshipApplication();

        when(internshipApplicationRepository.findByIdAndInternship_PostedBy_Credentials_EmailAndInternship_DeletedFalse(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL))
                .thenReturn(Optional.of(internshipApplication));
        when(interviewRepository.existsByInternshipApplicationAndInterviewStatus(internshipApplication, InterviewStatus.SCHEDULED)).thenReturn(true);

        // Act + Assert
        assertThrows(InterviewAlreadyExistsException.class,
                () -> employerService.createInterview(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL, new InterviewRequestDto("Message", LocalDateTime.now().plusDays(7), MeetingType.IN_PERSON, "123 Main St", "2124567273")));

        verifyNoInteractions(notificationService);
    }

    @Test
    void shouldCloseOldNotificationsBeforeNotifyingStudentWhenInterviewIsUpdated() throws Exception {
        // Arrange
        InternshipApplication internshipApplication = receivedInternshipApplication();
        Interview interview = new Interview(employer, internshipApplication, "2124567273", "Old message", LocalDateTime.now().plusDays(3), MeetingType.ONLINE, "old-link");
        interview.setId(30L);

        when(interviewRepository.findByIdAndEmployer_Credentials_Email(30L, EMPLOYER_EMAIL)).thenReturn(Optional.of(interview));

        // Act
        employerService.updateInterview(30L, EMPLOYER_EMAIL, new InterviewRequestDto("New message", LocalDateTime.now().plusDays(10), MeetingType.IN_PERSON, "123 Main St", "2124567273"));

        // Assert: the stale convocation is closed first, then the student is told about the update
        InOrder inOrder = inOrder(notificationService);
        inOrder.verify(notificationService).closeNotificationsOfTarget(TargetType.INTERVIEW, 30L);
        inOrder.verify(notificationService).notifyIfAbsent(NotificationType.INTERVIEW_UPDATED, 30L, internshipApplication.getStudent());
    }

    @Test
    void shouldNotNotifyStudentWhenUpdatingCancelledInterview() {
        // Arrange
        Interview interview = new Interview(employer, receivedInternshipApplication(), "2124567273", "Message", LocalDateTime.now().plusDays(7), MeetingType.ONLINE, "link");
        interview.setId(30L);
        interview.cancel(InterviewCancellationReason.CANCELLED_BY_EMPLOYER);

        when(interviewRepository.findByIdAndEmployer_Credentials_Email(30L, EMPLOYER_EMAIL)).thenReturn(Optional.of(interview));

        // Act + Assert
        assertThrows(InterviewCancelledException.class,
                () -> employerService.updateInterview(30L, EMPLOYER_EMAIL, new InterviewRequestDto("New", LocalDateTime.now().plusDays(10), MeetingType.IN_PERSON, "123 Main St", "2124567273")));

        verifyNoInteractions(notificationService);
    }

    @Test
    void shouldCloseInterviewNotificationsWithoutNotifyingStudentWhenInterviewIsCancelled() throws Exception {
        // Arrange
        Interview interview = new Interview(employer, receivedInternshipApplication(), "2124567273", "Message", LocalDateTime.now().plusDays(7), MeetingType.ONLINE, "link");
        interview.setId(30L);

        when(interviewRepository.findByIdAndEmployer_Credentials_Email(30L, EMPLOYER_EMAIL)).thenReturn(Optional.of(interview));

        // Act
        employerService.cancelInterview(30L, EMPLOYER_EMAIL);

        // Assert
        verify(notificationService).closeNotificationsOfTarget(TargetType.INTERVIEW, 30L);
        verifyNoMoreInteractions(notificationService);
    }

    // ---------- Helpers ----------

    private static InternshipApplication receivedInternshipApplication() {
        Credentials studentCredentials = Credentials.builder().email(STUDENT_EMAIL).password("Test123@-encoded").role(Role.STUDENT).build();
        Student student = new Student("Jane", "Doe", "1234567", studentCredentials, Discipline.COMPUTER_SCIENCE, null);
        student.setId(3L);

        CV cv = new CV();
        cv.setId(5L);
        cv.setFileName("cv.pdf");

        InternshipApplication internshipApplication = new InternshipApplication(internship, cv, student, LocalDate.now());
        internshipApplication.setId(INTERNSHIP_APPLICATION_ID);

        return internshipApplication;
    }

    @Test
    void shouldOfferInternshipToEveryApplication() throws Exception {
        // Arrange
        InternshipApplication first = receivedInternshipApplication();
        InternshipApplication second = receivedInternshipApplication();

        when(internshipApplicationRepository.findByIdAndInternship_PostedBy_Credentials_EmailAndInternship_DeletedFalse(20L, EMPLOYER_EMAIL))
                .thenReturn(Optional.of(first));
        when(internshipApplicationRepository.findByIdAndInternship_PostedBy_Credentials_EmailAndInternship_DeletedFalse(21L, EMPLOYER_EMAIL))
                .thenReturn(Optional.of(second));

        assertNotEquals(StudentInternshipConsent.PENDING, first.getStudentInternshipConsent());

        // Act
        employerService.offerInternshipsToStudents(List.of(20L, 21L), EMPLOYER_EMAIL);

        // Assert
        assertEquals(EmployerDecision.INTERNSHIP_OFFERED, first.getEmployerDecision());
        assertEquals(EmployerDecision.INTERNSHIP_OFFERED, second.getEmployerDecision());
        assertEquals(StudentInternshipConsent.PENDING, first.getStudentInternshipConsent());
        assertEquals(StudentInternshipConsent.PENDING, second.getStudentInternshipConsent());

        verify(internshipApplicationRepository).save(first);
        verify(internshipApplicationRepository).save(second);
    }

    @Test
    void shouldThrowWhenOfferingInternshipForUnknownApplication() {
        // Arrange
        when(internshipApplicationRepository.findByIdAndInternship_PostedBy_Credentials_EmailAndInternship_DeletedFalse(99L, EMPLOYER_EMAIL))
                .thenReturn(Optional.empty());

        // Act + Assert
        assertThrows(InternshipApplicationNotFoundException.class,
                () -> employerService.offerInternshipsToStudents(List.of(99L), EMPLOYER_EMAIL));

        verify(internshipApplicationRepository, never()).save(any(InternshipApplication.class));
    }


    // ---------- Interview / shortlist guards ----------

    @Test
    void shouldThrowWhenCreatingInterviewForApplicationWithOfferedInternship() {
        // Arrange
        InternshipApplication application = receivedInternshipApplication();
        application.updateEmployerDecision(EmployerDecision.INTERNSHIP_OFFERED);

        when(internshipApplicationRepository.findByIdAndInternship_PostedBy_Credentials_EmailAndInternship_DeletedFalse(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL))
                .thenReturn(Optional.of(application));

        // Act + Assert
        assertThrows(InternshipAlreadyOfferedException.class,
                () -> employerService.createInterview(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL, new InterviewRequestDto("Message", LocalDateTime.now().plusDays(7), MeetingType.IN_PERSON, "123 Main St", "2124567273")));

        verify(interviewRepository, never()).save(any(Interview.class));
        assertEquals(EmployerDecision.INTERNSHIP_OFFERED, application.getEmployerDecision());
    }

    @Test
    void shouldThrowWhenUpdatingInterviewForApplicationWithOfferedInternship() {
        // Arrange
        InternshipApplication application = receivedInternshipApplication();
        application.updateEmployerDecision(EmployerDecision.INTERNSHIP_OFFERED);

        LocalDateTime interviewDate = LocalDateTime.now().plusDays(7);

        Interview interview = new Interview(employer, application, "2124567273", "Old message",
                interviewDate, MeetingType.ONLINE, "old-link");
        interview.setId(30L);

        when(interviewRepository.findByIdAndEmployer_Credentials_Email(30L, EMPLOYER_EMAIL))
                .thenReturn(Optional.of(interview));

        // Act + Assert
        assertThrows(InternshipAlreadyOfferedException.class,
                () -> employerService.updateInterview(30L, EMPLOYER_EMAIL, new InterviewRequestDto("New message", LocalDateTime.now().plusDays(10), MeetingType.IN_PERSON, "123 Main St", "2124567273")));

        assertEquals("Old message", interview.getMessage());
        assertEquals(interviewDate, interview.getInterviewDate());
        assertEquals(EmployerDecision.INTERNSHIP_OFFERED, application.getEmployerDecision());

        verify(interviewRepository, never()).save(any(Interview.class));
        verifyNoInteractions(notificationService);
    }

    @Test
    void shouldThrowWhenAcceptingRejectedApplicationForInterview() {
        // Arrange
        InternshipApplication application = receivedInternshipApplication();
        application.updateEmployerDecision(EmployerDecision.REJECTED);

        when(internshipApplicationRepository.findByIdAndInternship_PostedBy_Credentials_EmailAndInternship_DeletedFalse(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL))
                .thenReturn(Optional.of(application));

        // Act + Assert
        assertThrows(ApplicationRejectedException.class,
                () -> employerService.acceptInternshipApplicationForInterview(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL));

        assertEquals(EmployerDecision.REJECTED, application.getEmployerDecision());
        verify(internshipApplicationRepository, never()).save(any(InternshipApplication.class));
    }

    @Test
    void shouldThrowWhenAcceptingForInterviewAnApplicationWithOfferedInternship() {
        // Arrange
        InternshipApplication application = receivedInternshipApplication();
        application.updateEmployerDecision(EmployerDecision.INTERNSHIP_OFFERED);

        when(internshipApplicationRepository.findByIdAndInternship_PostedBy_Credentials_EmailAndInternship_DeletedFalse(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL))
                .thenReturn(Optional.of(application));

        // Act + Assert
        assertThrows(InternshipAlreadyOfferedException.class,
                () -> employerService.acceptInternshipApplicationForInterview(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL));

        assertEquals(EmployerDecision.INTERNSHIP_OFFERED, application.getEmployerDecision());
        verify(internshipApplicationRepository, never()).save(any(InternshipApplication.class));
    }

    @Test
    void shouldRejectApplicationWhenInterviewWasOffered() throws Exception {
        // Arrange
        InternshipApplication application = receivedInternshipApplication();
        application.updateEmployerDecision(EmployerDecision.INTERVIEW_OFFERED);

        when(internshipApplicationRepository.findByIdAndInternship_PostedBy_Credentials_EmailAndInternship_DeletedFalse(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL))
                .thenReturn(Optional.of(application));
        when(interviewRepository.findByInternshipApplication(application)).thenReturn(List.of());

        // Act
        employerService.rejectInternshipApplication(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL);

        // Assert
        assertEquals(EmployerDecision.REJECTED, application.getEmployerDecision());
        verify(internshipApplicationRepository).save(application);
    }

    @ParameterizedTest
    @EnumSource(value = EmployerDecision.class, names = {"ACCEPTED", "INTERNSHIP_OFFERED"})
    void shouldThrowWhenRejectingApplicationThatIsAcceptedOrOffered(EmployerDecision decision) {
        // Arrange
        InternshipApplication application = receivedInternshipApplication();
        application.updateEmployerDecision(decision);

        when(internshipApplicationRepository.findByIdAndInternship_PostedBy_Credentials_EmailAndInternship_DeletedFalse(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL))
                .thenReturn(Optional.of(application));

        // Act + Assert
        assertThrows(ApplicationAlreadyAcceptedException.class,
                () -> employerService.rejectInternshipApplication(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL));

        assertEquals(decision, application.getEmployerDecision());
        verify(internshipApplicationRepository, never()).save(any(InternshipApplication.class));
        verifyNoInteractions(interviewRepository);
    }

    @Test
    void shouldThrowWhenRejectingApplicationThatIsAlreadyRejected() {
        // Arrange
        InternshipApplication application = receivedInternshipApplication();
        application.updateEmployerDecision(EmployerDecision.REJECTED);

        when(internshipApplicationRepository.findByIdAndInternship_PostedBy_Credentials_EmailAndInternship_DeletedFalse(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL))
                .thenReturn(Optional.of(application));

        // Act + Assert
        assertThrows(ApplicationAlreadyRejectedException.class,
                () -> employerService.rejectInternshipApplication(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL));

        assertEquals(EmployerDecision.REJECTED, application.getEmployerDecision());
        verify(internshipApplicationRepository, never()).save(any(InternshipApplication.class));
        verifyNoInteractions(interviewRepository);
    }

    @Test
    void shouldThrowWhenOfferingInternshipForRejectedApplication() {
        // Arrange
        InternshipApplication application = receivedInternshipApplication();
        application.updateEmployerDecision(EmployerDecision.REJECTED);

        when(internshipApplicationRepository.findByIdAndInternship_PostedBy_Credentials_EmailAndInternship_DeletedFalse(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL))
                .thenReturn(Optional.of(application));

        // Act + Assert
        assertThrows(ApplicationRejectedException.class,
                () -> employerService.offerInternshipsToStudents(List.of(INTERNSHIP_APPLICATION_ID), EMPLOYER_EMAIL));

        assertEquals(EmployerDecision.REJECTED, application.getEmployerDecision());
        verify(internshipApplicationRepository, never()).save(any(InternshipApplication.class));
    }

    @Test
    void shouldThrowStudentAlreadyEmployedWhenOfferingInternshipToEmployedStudent() {
        // Arrange
        InternshipApplication application = receivedInternshipApplication();
        Student student = application.getStudent();

        student.markAsEmployed();

        when(internshipApplicationRepository.findByIdAndInternship_PostedBy_Credentials_EmailAndInternship_DeletedFalse(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL))
                .thenReturn(Optional.of(application));

        // Act + Assert
        assertThrows(StudentAlreadyEmployedException.class,
                () -> employerService.offerInternshipsToStudents(List.of(INTERNSHIP_APPLICATION_ID), EMPLOYER_EMAIL));

        assert (EmployerDecision.PENDING).equals(application.getEmployerDecision());

        verify(internshipApplicationRepository, never()).save(any(InternshipApplication.class));
        verifyNoInteractions(notificationService);
    }

    @Test
    void shouldThrowWhenOfferingInternshipForApplicationAlreadyOffered() {
        // Arrange
        InternshipApplication application = receivedInternshipApplication();
        application.updateEmployerDecision(EmployerDecision.INTERNSHIP_OFFERED);
        application.setStudentInternshipConsent(StudentInternshipConsent.ACCEPTED);

        when(internshipApplicationRepository.findByIdAndInternship_PostedBy_Credentials_EmailAndInternship_DeletedFalse(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL))
                .thenReturn(Optional.of(application));

        // Act + Assert
        assertThrows(InternshipAlreadyOfferedException.class,
                () -> employerService.offerInternshipsToStudents(List.of(INTERNSHIP_APPLICATION_ID), EMPLOYER_EMAIL));

        // The student's answer must not be reset to PENDING
        assertEquals(StudentInternshipConsent.ACCEPTED, application.getStudentInternshipConsent());
        verify(internshipApplicationRepository, never()).save(any(InternshipApplication.class));
    }

    // ---------- Internship offered notification ----------

    @Test
    void shouldNotifyStudentWhenInternshipIsOffered() throws Exception {
        // Arrange
        InternshipApplication application = receivedInternshipApplication();

        when(internshipApplicationRepository.findByIdAndInternship_PostedBy_Credentials_EmailAndInternship_DeletedFalse(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL))
                .thenReturn(Optional.of(application));

        // Act
        employerService.offerInternshipsToStudents(List.of(INTERNSHIP_APPLICATION_ID), EMPLOYER_EMAIL);

        // Assert
        verify(notificationService).notifyInternshipOffered(application);
    }

    @Test
    void shouldNotifyEveryStudentWhenInternshipsAreOffered() throws Exception {
        // Arrange
        InternshipApplication first = receivedInternshipApplication();
        InternshipApplication second = receivedInternshipApplication();

        when(internshipApplicationRepository.findByIdAndInternship_PostedBy_Credentials_EmailAndInternship_DeletedFalse(20L, EMPLOYER_EMAIL))
                .thenReturn(Optional.of(first));
        when(internshipApplicationRepository.findByIdAndInternship_PostedBy_Credentials_EmailAndInternship_DeletedFalse(21L, EMPLOYER_EMAIL))
                .thenReturn(Optional.of(second));

        // Act
        employerService.offerInternshipsToStudents(List.of(20L, 21L), EMPLOYER_EMAIL);

        // Assert
        verify(notificationService).notifyInternshipOffered(first);
        verify(notificationService).notifyInternshipOffered(second);
    }

    @Test
    void shouldNotNotifyStudentWhenOfferingInternshipForRejectedApplication() {
        // Arrange
        InternshipApplication application = receivedInternshipApplication();
        application.updateEmployerDecision(EmployerDecision.REJECTED);

        when(internshipApplicationRepository.findByIdAndInternship_PostedBy_Credentials_EmailAndInternship_DeletedFalse(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL))
                .thenReturn(Optional.of(application));

        // Act + Assert
        assertThrows(ApplicationRejectedException.class,
                () -> employerService.offerInternshipsToStudents(List.of(INTERNSHIP_APPLICATION_ID), EMPLOYER_EMAIL));

        verify(notificationService, never()).notifyInternshipOffered(any(InternshipApplication.class));
    }

    @Test
    void shouldNotNotifyStudentWhenInternshipWasAlreadyOffered() {
        // Arrange
        InternshipApplication application = receivedInternshipApplication();
        application.updateEmployerDecision(EmployerDecision.INTERNSHIP_OFFERED);

        when(internshipApplicationRepository.findByIdAndInternship_PostedBy_Credentials_EmailAndInternship_DeletedFalse(INTERNSHIP_APPLICATION_ID, EMPLOYER_EMAIL))
                .thenReturn(Optional.of(application));

        // Act + Assert
        assertThrows(InternshipAlreadyOfferedException.class,
                () -> employerService.offerInternshipsToStudents(List.of(INTERNSHIP_APPLICATION_ID), EMPLOYER_EMAIL));

        verify(notificationService, never()).notifyInternshipOffered(any(InternshipApplication.class));
    }

    @Test
    void shouldNotNotifyStudentWhenOfferingInternshipForUnknownApplication() {
        // Arrange
        when(internshipApplicationRepository.findByIdAndInternship_PostedBy_Credentials_EmailAndInternship_DeletedFalse(99L, EMPLOYER_EMAIL))
                .thenReturn(Optional.empty());

        // Act + Assert
        assertThrows(InternshipApplicationNotFoundException.class,
                () -> employerService.offerInternshipsToStudents(List.of(99L), EMPLOYER_EMAIL));

        verify(notificationService, never()).notifyInternshipOffered(any(InternshipApplication.class));
    }

    // ---------- Helpers ----------

    private static Internship createInternship() {
        Internship newInternship = new Internship("Software Developer", "Develop applications", "Java, Spring", 16, "Montreal", WorkMode.HYBRID, START_DATE, APPLICATION_DEADLINE, new BigDecimal("25.00"), false, employer, currentSession, LocalDateTime.now());
        ReflectionTestUtils.setField(newInternship, "id", 10L);

        return newInternship;
    }
}