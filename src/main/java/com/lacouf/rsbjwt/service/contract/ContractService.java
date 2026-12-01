package com.lacouf.rsbjwt.service.contract;

import com.lacouf.rsbjwt.exception.contract.*;
import com.lacouf.rsbjwt.exception.internship.InternshipNotFoundException;
import com.lacouf.rsbjwt.exception.session.AcademicSessionNotFoundException;
import com.lacouf.rsbjwt.exception.signature.IncorrectSignaturePasswordException;
import com.lacouf.rsbjwt.exception.user.UserNotFoundException;
import com.lacouf.rsbjwt.model.application.EmployerDecision;
import com.lacouf.rsbjwt.model.application.InternshipApplication;
import com.lacouf.rsbjwt.model.contract.Contract;
import com.lacouf.rsbjwt.model.document.DocumentLanguage;
import com.lacouf.rsbjwt.model.contract.ContractParty;
import com.lacouf.rsbjwt.model.evaluation.intern.InternEvaluation;
import com.lacouf.rsbjwt.model.internship.Internship;
import com.lacouf.rsbjwt.model.internship.TranslatedContent;
import com.lacouf.rsbjwt.model.internship_tracking.InternshipTracking;
import com.lacouf.rsbjwt.model.notification.NotificationType;
import com.lacouf.rsbjwt.model.user.Student;
import com.lacouf.rsbjwt.model.user.UserApp;
import com.lacouf.rsbjwt.repository.contract.ContractRepository;
import com.lacouf.rsbjwt.repository.internship_tracking.InternshipTrackingRepository;
import com.lacouf.rsbjwt.service.dto.response.contract.ContractResponseDto;
import com.lacouf.rsbjwt.service.dto.response.document.DocumentFileResponseDto;
import com.lacouf.rsbjwt.service.notification.NotificationService;
import com.lacouf.rsbjwt.service.session.AcademicSessionService;
import com.lacouf.rsbjwt.service.traduction.TraductionService;
import com.lacouf.rsbjwt.service.users.UserAppService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class ContractService {
    private static final String FILE_NAME_PREFIX = "contrat-";
    private static final String PDF_EXTENSION = ".pdf";

    private final ContractPdfGenerator contractPdfGenerator;
    private final ContractRepository contractRepository;

    private final InternshipTrackingRepository internshipTrackingRepository;
    private final UserAppService userAppService;
    private final AcademicSessionService academicSessionService;
    private final NotificationService notificationService;

    private final Clock clock;

    public ContractService(ContractPdfGenerator contractPdfGenerator, ContractRepository contractRepository, InternshipTrackingRepository internshipTrackingRepository, UserAppService userAppService, AcademicSessionService academicSessionService, NotificationService notificationService, Clock clock) {
        this.contractPdfGenerator = contractPdfGenerator;
        this.contractRepository = contractRepository;
        this.internshipTrackingRepository = internshipTrackingRepository;
        this.userAppService = userAppService;
        this.academicSessionService = academicSessionService;
        this.notificationService = notificationService;
        this.clock = clock;
    }

    @Transactional
    public void createContract(InternshipApplication application) throws ContractAlreadyExistsException, StudentAlreadyEmployedException, ApplicationRejectedException, ApplicationNotOfferedException, InternshipNotFoundException {
        checkIfContractCanBeCreated(application);

        Contract contract = contractRepository.save(new Contract(application, LocalDateTime.now(clock)));

        notificationService.notifyManagers(NotificationType.NEW_CONTRACT, contract.getId());

        notificationService.notifyIfAbsent(ContractParty.EMPLOYER.getContractToSignNotification(), contract.getId(), contract.getEmployer());
        notificationService.notifyIfAbsent(ContractParty.STUDENT.getContractToSignNotification(), contract.getId(), contract.getStudent());
    }

    @Transactional(readOnly = true)
    public List<ContractResponseDto> getContracts(String email, Long sessionId, String lang) throws UserNotFoundException, AcademicSessionNotFoundException {
        UserApp user = userAppService.findUserByEmail(email);
        String targetLang = TraductionService.normalizeLang(lang);

        return contractRepository.findByInternship_Session(academicSessionService.findSessionOrCurrent(sessionId)).stream()
                .filter(contract -> contract.isPartyOf(user))
                .map(contract -> toResponseDto(contract, targetLang))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ContractResponseDto> getContractsToSign(String email, String lang) throws UserNotFoundException {
        UserApp user = userAppService.findUserByEmail(email);
        String targetLang = TraductionService.normalizeLang(lang);

        return contractRepository.findAll().stream()
                .filter(contract -> contract.isWaitingForSignatureOf(user))
                .map(contract -> toResponseDto(contract, targetLang))
                .toList();
    }

    @Transactional
    public ContractResponseDto signContract(String email, long contractId, String password) throws UserNotFoundException, IncorrectSignaturePasswordException, ContractNotFoundException, ContractAlreadySignedException, ContractNotSignedByStudentAndEmployerException {
        UserApp signer = userAppService.findUserByEmail(email);

        userAppService.verifyIfSignaturePasswordIsIncorrect(signer, password);

        return sign(contractId, signer);
    }

    // Dev Mode only (called from DevController): signs without password
    @Transactional
    public ContractResponseDto devSignContract(String email, long contractId) throws UserNotFoundException, ContractNotFoundException, ContractAlreadySignedException, ContractNotSignedByStudentAndEmployerException {
        return sign(contractId, userAppService.findUserByEmail(email));
    }

    @Transactional(readOnly = true)
    public DocumentFileResponseDto getContractFile(String email, long contractId, DocumentLanguage language) throws UserNotFoundException, ContractNotFoundException {
        Contract contract = findContractOf(userAppService.findUserByEmail(email), contractId);

        return new DocumentFileResponseDto(contractId, FILE_NAME_PREFIX + contractId + PDF_EXTENSION, contractPdfGenerator.generate(contract, language));
    }

    private Contract findContract(long contractId) throws ContractNotFoundException {
        return contractRepository.findById(contractId).orElseThrow(() -> new ContractNotFoundException(contractId));
    }

    private ContractResponseDto toResponseDto(Contract contract, String targetLang) {
        TranslatedContent translation = targetLang == null ? null : contract.getInternship().getTranslation(targetLang).orElse(null);

        return ContractResponseDto.of(contract, translation);
    }

    private LocalDateTime getSigningTime(Contract contract, ContractParty party) throws ContractAlreadySignedException {
        if (contract.isSignedBy(party)) {
            throw new ContractAlreadySignedException(contract.getId(), party);
        }

        return LocalDateTime.now(clock);
    }

    private void notifyManagersThatContractIsReadyToSign(Contract contract) {
        notificationService.closeNotificationsOfType(NotificationType.NEW_CONTRACT, contract.getId());

        notificationService.notifyManagers(ContractParty.MANAGER.getContractToSignNotification(), contract.getId());
    }

    private void notifyEmployerOfEvaluationToFill(InternEvaluation evaluation, InternshipTracking tracking) {
        notificationService.notifyIfAbsent(evaluation.getToFillNotification(), evaluation.getId(), tracking.getEmployer());
    }

    private void checkIfContractCanBeCreated(InternshipApplication application) throws ContractAlreadyExistsException, StudentAlreadyEmployedException, ApplicationRejectedException, ApplicationNotOfferedException, InternshipNotFoundException {
        Internship internship = application.getInternship();

        if (internship.isDeleted()) {
            throw new InternshipNotFoundException(internship.getId());
        }

        if (contractRepository.existsByStudentAndInternship(application.getStudent(), application.getInternship())) {
            throw new ContractAlreadyExistsException(application.getId());
        }

        EmployerDecision decision = application.getEmployerDecision();

        if (decision == EmployerDecision.REJECTED) {
            throw new ApplicationRejectedException(application.getId());
        }
        if (decision != EmployerDecision.INTERNSHIP_OFFERED) {
            throw new ApplicationNotOfferedException(application.getId());
        }

        Student student = application.getStudent();
        if (student.isEmployed()) {
            throw new StudentAlreadyEmployedException(student.getId());
        }
    }

    private void checkIfPartyCanSign(Contract contract, ContractParty party) throws ContractNotSignedByStudentAndEmployerException {
        if (!contract.canBeSignedBy(party)) {
            throw new ContractNotSignedByStudentAndEmployerException(contract.getId());
        }
    }

    private ContractResponseDto sign(long contractId, UserApp signer) throws ContractNotFoundException, ContractAlreadySignedException, ContractNotSignedByStudentAndEmployerException {
        Contract contract = findContract(contractId);
        ContractParty party = findPartyOf(contract, signer);
        LocalDateTime signedAt = getSigningTime(contract, party);

        checkIfPartyCanSign(contract, party);
        contract.sign(party, signer, signedAt);

        notificationService.closeNotificationsOfType(party.getContractToSignNotification(), contractId);

        if (party != ContractParty.MANAGER && contract.isSignedByStudentAndEmployer()) {
            notifyManagersThatContractIsReadyToSign(contract);
        }

        if (contract.isFullySigned()) {
            InternshipTracking tracking = internshipTrackingRepository.save(new InternshipTracking(contract));

            notifyEmployerOfEvaluationToFill(tracking.getInternEvaluation(), tracking);
        }

        return ContractResponseDto.of(contractRepository.save(contract));
    }

    private Contract findContractOf(UserApp user, long contractId) throws ContractNotFoundException {
        return contractRepository.findById(contractId)
                .filter(contract -> contract.isPartyOf(user))
                .orElseThrow(() -> new ContractNotFoundException(contractId));
    }

    private ContractParty findPartyOf(Contract contract, UserApp user) throws ContractNotFoundException {
        return contract.findPartyOf(user).orElseThrow(() -> new ContractNotFoundException(contract.getId()));
    }
}
