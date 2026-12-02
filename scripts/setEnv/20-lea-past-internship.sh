#!/usr/bin/env bash
# Étape 20 : stage de Léa Tremblay à la session d'hiver passée, chez Tech Quebec (« Soutien informatique aux utilisateurs »)
#   CV approuvé, lettre et relevé, candidature, embauche, contrat signé par les trois parties,
#   Julien Lemieux assigné, puis les deux évaluations remplies et signées.
# Prérequis : Léa, Sophie et Julien inscrits, l'offre créée et approuvée (étape 07).
# À lancer AVANT l'étape 10 (qui range l'offre et la candidature dans la session passée)
# et AVANT l'étape 11 (qui fait expirer l'accès de Léa) : l'API refuse ces actions après.
# L'API ne permet pas de reculer les dates : CV, documents, contrat et évaluations sont datés dans la base.
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

STUDENT_EMAIL="lea.tremblay@claurendeau.qc.ca"
STUDENT_PASSWORD='Lea2026!'
EMPLOYER_EMAIL="sophie.roy@techquebec.com"
EMPLOYER_PASSWORD='Sophie123@'
TEACHER_EMAIL="julien.lemieux@claurendeau.qc.ca"
TEACHER_PASSWORD='Julien2026!'
INTERNSHIP_TITLE="Soutien informatique aux utilisateurs"
CV_FILE="CV_Lea_Tremblay.pdf"
COVER_LETTER_FILE="Lettre_Lea_Tremblay_Tech_Quebec.pdf"
TRANSCRIPT_FILE="Releve_Lea_Tremblay.pdf"

PAST_WINTER_YEAR=$(past_winter_year)
PAST_SEARCH_YEAR=$((PAST_WINTER_YEAR - 1))
PAST_SESSION_ID="(SELECT id FROM academic_session WHERE season = 'WINTER' AND session_year = $PAST_WINTER_YEAR)"
STUDENT_ID="(SELECT id FROM user_app WHERE email = '$STUDENT_EMAIL')"
TRACKING_ID="(SELECT id FROM internship_tracking WHERE student_id = $STUDENT_ID)"

MANAGER_TOKEN=$(login "$MANAGER_EMAIL" "$MANAGER_PASSWORD")
[[ -n "$MANAGER_TOKEN" ]] || fail "connexion du gestionnaire impossible"

log "Léa : CV approuvé, lettre et relevé"
T=$(login "$STUDENT_EMAIL" "$STUDENT_PASSWORD")
upload_cv           "$T" "$CV_FILE"
upload_cover_letter "$T" "$COVER_LETTER_FILE"
upload_transcript   "$T" "$TRANSCRIPT_FILE"
cv_id=$(get_json "$API/manager/cvs" "$MANAGER_TOKEN" | id_where fileName "$CV_FILE")
[[ -n "$cv_id" ]] || fail "CV $CV_FILE introuvable"
request PUT "$API/manager/cvs/$cv_id/approve" "$MANAGER_TOKEN"

log "Léa postule, Sophie lui offre le stage et Léa l'accepte"
apply "$STUDENT_EMAIL" "$STUDENT_PASSWORD" "$INTERNSHIP_TITLE" "$CV_FILE" "$COVER_LETTER_FILE" "$TRANSCRIPT_FILE"
offer        "$EMPLOYER_EMAIL" "$EMPLOYER_PASSWORD" "$STUDENT_EMAIL" "$INTERNSHIP_TITLE"
accept_offer "$STUDENT_EMAIL" "$STUDENT_PASSWORD" "$INTERNSHIP_TITLE"

log "Contrat signé par Léa, Sophie, puis le gestionnaire"
contract_id=$(sql "SELECT id FROM contract WHERE student_id = $STUDENT_ID;")
[[ -n "$contract_id" ]] || fail "contrat de $STUDENT_EMAIL introuvable"
for signer in "$STUDENT_EMAIL" "$EMPLOYER_EMAIL" "$MANAGER_EMAIL"; do
  request PUT "$API/dev/contracts/$contract_id/signature?email=$signer" "$MANAGER_TOKEN"
done

log "Julien Lemieux assigné au stage de Léa"
tracking_id=$(get_json "$API/manager/internship-trackings" "$MANAGER_TOKEN" | id_where student.email "$STUDENT_EMAIL")
[[ -n "$tracking_id" ]] || fail "suivi de stage de $STUDENT_EMAIL introuvable"
teacher_id=$(get_json "$API/manager/internship-trackings/$tracking_id/teachers" "$MANAGER_TOKEN" | id_where email "$TEACHER_EMAIL")
[[ -n "$teacher_id" ]] || fail "professeur $TEACHER_EMAIL introuvable"
request PUT "$API/manager/internship-trackings/$tracking_id/teacher/$teacher_id" "$MANAGER_TOKEN"

log "Évaluation du milieu de stage remplie et signée par Julien"
workplace_evaluation_id=$(sql "SELECT id FROM workplace_evaluation WHERE tracking_id = $TRACKING_ID;")
[[ -n "$workplace_evaluation_id" ]] || fail "évaluation du milieu de stage de $STUDENT_EMAIL introuvable"
T=$(login "$TEACHER_EMAIL" "$TEACHER_PASSWORD")
put_json "$API/teacher/workplace-evaluations/$workplace_evaluation_id" "$(cat <<'JSON'
{
  "ratings": {
    "TASKS_MATCH_AGREEMENT": "TOTALLY_AGREE", "ONBOARDING_MEASURES": "TOTALLY_AGREE",
    "SUPERVISION_SUFFICIENT": "SOMEWHAT_AGREE", "HEALTH_AND_SAFETY_COMPLIANT": "TOTALLY_AGREE",
    "WORK_CLIMATE_PLEASANT": "TOTALLY_AGREE", "PUBLIC_TRANSIT_ACCESSIBLE": "TOTALLY_AGREE",
    "SALARY_INTERESTING": "SOMEWHAT_AGREE", "SUPERVISOR_COMMUNICATION_SMOOTH": "TOTALLY_AGREE",
    "EQUIPMENT_ADEQUATE": "TOTALLY_AGREE", "WORKLOAD_ACCEPTABLE": "SOMEWHAT_AGREE"
  },
  "supervisionHoursPerWeek": {"month1": 6, "month2": 4, "month3": 3},
  "hourlySalary": 20,
  "comments": "Équipe TI accueillante. Léa a traité des billets de soutien dès la deuxième semaine.",
  "generalObservations": {
    "preferredForStage": "FIRST", "openToInternCount": "ONE",
    "wouldWelcomeSameInternAgain": true, "variableShifts": false, "shiftRanges": []
  }
}
JSON
)" "$T"
request PUT "$API/dev/workplace-evaluations/$workplace_evaluation_id/signature?email=$TEACHER_EMAIL" "$MANAGER_TOKEN"

log "Évaluation de la stagiaire remplie et signée par Sophie"
intern_evaluation_id=$(sql "SELECT id FROM intern_evaluation WHERE tracking_id = $TRACKING_ID;")
[[ -n "$intern_evaluation_id" ]] || fail "évaluation de la stagiaire $STUDENT_EMAIL introuvable"
T=$(login "$EMPLOYER_EMAIL" "$EMPLOYER_PASSWORD")
put_json "$API/employer/intern-evaluations/$intern_evaluation_id" "$(cat <<'JSON'
{
  "ratings": {
    "PLAN_AND_ORGANIZE_WORK": "SOMEWHAT_AGREE", "UNDERSTAND_INSTRUCTIONS_QUICKLY": "TOTALLY_AGREE",
    "KEEP_STEADY_PACE": "TOTALLY_AGREE", "SET_PRIORITIES": "SOMEWHAT_AGREE", "MEET_DEADLINES": "TOTALLY_AGREE",
    "FULFILL_MANDATES": "TOTALLY_AGREE", "PAY_ATTENTION_TO_DETAILS": "TOTALLY_AGREE", "CHECK_OWN_WORK": "SOMEWHAT_AGREE",
    "SEEK_IMPROVEMENT": "TOTALLY_AGREE", "ANALYZE_PROBLEMS": "TOTALLY_AGREE",
    "MAKE_CONTACTS_EASILY": "TOTALLY_AGREE", "CONTRIBUTE_TO_TEAMWORK": "TOTALLY_AGREE",
    "ADAPT_TO_COMPANY_CULTURE": "TOTALLY_AGREE", "ACCEPT_CONSTRUCTIVE_CRITICISM": "TOTALLY_AGREE",
    "BE_RESPECTFUL": "TOTALLY_AGREE", "LISTEN_ACTIVELY": "TOTALLY_AGREE",
    "SHOW_INTEREST_AND_MOTIVATION": "TOTALLY_AGREE", "EXPRESS_IDEAS_CLEARLY": "SOMEWHAT_AGREE",
    "SHOW_INITIATIVE": "TOTALLY_AGREE", "WORK_SAFELY": "TOTALLY_AGREE",
    "SHOW_RESPONSIBILITY": "TOTALLY_AGREE", "BE_PUNCTUAL_AND_ASSIDUOUS": "TOTALLY_AGREE"
  },
  "sectionComments": {
    "INTERPERSONAL_RELATIONS": "Très appréciée des employés qu'elle a aidés."
  },
  "overallAppreciation": "EXCEEDS_EXPECTATIONS",
  "appreciationDetails": "Patiente et méthodique. Ses guides pour les utilisateurs sont encore utilisés par l'équipe.",
  "discussedWithIntern": true,
  "supervisionHoursPerWeek": 4,
  "nextInternshipInterest": "YES",
  "technicalTrainingComments": "Oui, ses cours de systèmes d'exploitation et de réseaux l'ont bien préparée.",
  "supervisorJobTitle": "Directrice technique"
}
JSON
)" "$T"
request PUT "$API/dev/intern-evaluations/$intern_evaluation_id/signature?email=$EMPLOYER_EMAIL" "$MANAGER_TOKEN"

log "Documents, contrat et évaluations de Léa datés de la session d'hiver $PAST_WINTER_YEAR"
ensure_winter_session "$PAST_WINTER_YEAR"
sql "UPDATE cv
     SET session_id = $PAST_SESSION_ID
     WHERE id = (SELECT id FROM document WHERE file_name = '$CV_FILE');"
sql "UPDATE document
     SET upload_date = CASE file_name WHEN '$CV_FILE' THEN TIMESTAMP '$PAST_SEARCH_YEAR-11-10 09:00'
                                      ELSE TIMESTAMP '$PAST_SEARCH_YEAR-11-18 20:30' END
     WHERE file_name IN ('$CV_FILE', '$COVER_LETTER_FILE', '$TRANSCRIPT_FILE');"
sql "UPDATE contract
     SET created_at = '$PAST_SEARCH_YEAR-12-03 10:00',
         student_signed_at = '$PAST_SEARCH_YEAR-12-04 18:30',
         employer_signed_at = '$PAST_SEARCH_YEAR-12-05 09:15',
         manager_signed_at = '$PAST_SEARCH_YEAR-12-08 11:00'
     WHERE id = $contract_id;"
sql "UPDATE workplace_evaluation
     SET updated_at = '$PAST_WINTER_YEAR-03-18 15:40', signed_at = '$PAST_WINTER_YEAR-03-18 15:45'
     WHERE id = $workplace_evaluation_id;"
sql "UPDATE intern_evaluation
     SET updated_at = '$PAST_WINTER_YEAR-04-09 10:20', signed_at = '$PAST_WINTER_YEAR-04-09 10:30'
     WHERE id = $intern_evaluation_id;"

# Tout ce stage est terminé : ses notifications sont lues depuis longtemps
sql "UPDATE notification
     SET status = 'READ'
     WHERE (target_type = 'CV' AND target_id = $cv_id)
        OR (target_type = 'CONTRACT' AND target_id = $contract_id)
        OR (target_type = 'WORKPLACE_EVALUATION' AND target_id = $workplace_evaluation_id)
        OR (target_type = 'INTERN_EVALUATION' AND target_id = $intern_evaluation_id);"
