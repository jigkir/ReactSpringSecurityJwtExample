#!/usr/bin/env bash
# demo-finale.sh : prépare la démo de la présentation finale (voir scenario-happy-day.md).
# Tout le parcours se fait en direct, y compris l'inscription de Samuel et la création de l'offre de Sophie.
# Le script crée seulement :
#   - les autres comptes : Sophie (employeuse), Julien (professeur) et Léa (étudiante) ;
#   - ce qui existait déjà dans la session d'hiver passée : le stage de Léa chez Sophie, « Soutien informatique
#     aux utilisateurs » (documents, contrat, évaluations signées), et l'accès de Léa, qui date de cette session ;
#   - d'autres étudiants, un par étape de la recherche de stage, pour la page « Statuts des étudiants ».
# À mettre dans scripts/, à côté de startFE.sh. Lancer après ▶ #1 (Compose Deployment) dans IntelliJ :
#   ./scripts/demo-finale.sh
# Le gestionnaire existe déjà au démarrage du backend (gestion.stages@claurendeau.qc.ca / John123#).
set -uo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/setEnv"
source "$DIR/lib.sh"

run_step() {
  ( source "$DIR/$1.sh" ) || fail "l'étape $1 a échoué"
}

run_step 01-docker
run_step 02-backend

log "Comptes de la démo (Samuel s'inscrit en direct)"
employer Sophie Roy     sophie.roy@techquebec.com 'Sophie123@' "Tech Quebec" COMPUTER_SCIENCE 5145550123
teacher  Julien Lemieux 10456   julien.lemieux@claurendeau.qc.ca 'Julien2026!' COMPUTER_SCIENCE
student  Léa    Tremblay 2234567 lea.tremblay@claurendeau.qc.ca  'Lea2026!'    COMPUTER_SCIENCE

log "Session passée : offre « Soutien informatique aux utilisateurs » de Sophie, où Léa a fait son stage"
T=$(login sophie.roy@techquebec.com 'Sophie123@')
internship "$T" "$(cat <<'JSON'
{
  "title": "Soutien informatique aux utilisateurs",
  "description": "Tu aideras l'équipe TI de Tech Quebec à accompagner les 120 employés du siège social.\n\nTâches :\n- Répondre aux demandes de soutien dans notre outil de billets\n- Préparer et configurer les nouveaux postes de travail\n- Rédiger des guides pour les utilisateurs\n\nProfil recherché : patience, sens du service et bonne communication.",
  "requiredSkills": "Windows 11, Microsoft 365, Active Directory, Service à la clientèle",
  "durationInWeeks": 10, "location": "Montréal", "workMode": "IN_PERSON",
  "startDate": "2027-03-01", "applicationDeadline": "2027-01-29",
  "compensationAmount": 20.00, "compensationNegotiable": false
}
JSON
)"
run_step 07-approve-internships
run_step 20-lea-past-internship
run_step 10-past-session

log "Session passée : accès de Léa"
run_step 11-expired-student

run_step 21-student-statuses
run_step 19-demo-notifications

run_step 06-frontend

cd "$FRONT_DIR" || fail "dossier react-vite-project introuvable : $FRONT_DIR"
log "npm run dev"
VITE_DEV_MODE=true npm run dev
