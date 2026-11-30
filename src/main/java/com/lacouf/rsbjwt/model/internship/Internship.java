package com.lacouf.rsbjwt.model.internship;


import com.lacouf.rsbjwt.model.ReviewStatus;
import com.lacouf.rsbjwt.model.TranslationStatus;
import com.lacouf.rsbjwt.model.session.AcademicSession;
import com.lacouf.rsbjwt.model.user.Employer;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.ToString;
import org.hibernate.annotations.BatchSize;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@Entity
@NoArgsConstructor
@Getter
public class Internship {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String requiredSkills;

    @Column(nullable = false)
    private int durationInWeeks;

    @Column(nullable = false)
    private String location;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private WorkMode workMode;

    @Column(nullable = false)
    private LocalDate startDate;

    @Column(nullable = false)
    private LocalDate applicationDeadline;

    private BigDecimal compensationAmount;

    private boolean compensationNegotiable;

    @Column(nullable = false)
    private boolean deleted;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ReviewStatus status;

    @Column(columnDefinition = "TEXT")
    private String rejectionComment;

    @ToString.Exclude
    @ManyToOne
    @JoinColumn(name = "employer_id")
    private Employer postedBy;

    @Column
    private LocalDateTime uploadDate;

    @ManyToOne(optional = false)
    @JoinColumn(name = "session_id", nullable = false)
    private AcademicSession session;

    @Enumerated(EnumType.STRING)
    private TranslationStatus translationStatus = TranslationStatus.PENDING;

    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(name = "internship_translations", joinColumns = @JoinColumn(name = "internship_id"))
    @MapKeyColumn(name = "lang")
    @BatchSize(size = 50)
    @ToString.Exclude
    private Map<String, TranslatedContent> translations = new HashMap<>();

    public Internship(String title, String description, String requiredSkills, int durationInWeeks, String location, WorkMode workMode, LocalDate startDate, LocalDate applicationDeadline, BigDecimal compensationAmount, boolean compensationNegotiable, Employer employer, AcademicSession session, LocalDateTime uploadDate) {
        this.title = title;
        this.description = description;
        this.requiredSkills = requiredSkills;
        this.durationInWeeks = durationInWeeks;
        this.location = location;
        this.workMode = workMode;
        this.startDate = startDate;
        this.applicationDeadline = applicationDeadline;
        this.compensationAmount = compensationAmount;
        this.compensationNegotiable = compensationNegotiable;
        this.session = session;
        this.status = ReviewStatus.PENDING;
        this.postedBy = employer;
        this.deleted = false;
        this.uploadDate = uploadDate;
    }

    public void update(String title, String description, String requiredSkills, int durationInWeeks,
                       String location, WorkMode workMode, LocalDate startDate, LocalDate applicationDeadline,
                       BigDecimal compensationAmount, boolean compensationNegotiable, AcademicSession session) {
        this.title = title;
        this.description = description;
        this.requiredSkills = requiredSkills;
        this.durationInWeeks = durationInWeeks;
        this.location = location;
        this.workMode = workMode;
        this.startDate = startDate;
        this.applicationDeadline = applicationDeadline;
        this.compensationAmount = compensationAmount;
        this.compensationNegotiable = compensationNegotiable;
        this.session = session;
        this.translationStatus = TranslationStatus.PENDING;
    }

    public void resubmitForReview() {
        this.status = ReviewStatus.PENDING;
        this.rejectionComment = null;
    }

    public void markAsDeleted() {
        this.deleted = true;
    }

    public void approve() {
        this.status = ReviewStatus.APPROVED;
        this.rejectionComment = null;
    }

    public void reject(String comment) {
        this.status = ReviewStatus.REJECTED;
        this.rejectionComment = comment;
        this.translationStatus = TranslationStatus.PENDING;
    }

    public LocalDate getEndDate() {
        return startDate.plusWeeks(durationInWeeks).minusDays(1);
    }

    public void replaceTranslations(Map<String, TranslatedContent> newOnes) {
        translations.clear();
        translations.putAll(newOnes);
        this.translationStatus = TranslationStatus.DONE;
    }

    public Optional<TranslatedContent> getTranslation(String lang) {
        return Optional.ofNullable(translations.get(lang));
    }

    public void setId(long id) {
        this.id = id;
    }

    public void setStatus(ReviewStatus status) {
        this.status = status;
    }

    public void setApplicationDeadline(LocalDate deadline) {
        this.applicationDeadline = deadline;
    }
}