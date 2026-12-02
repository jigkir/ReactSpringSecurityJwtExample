#!/usr/bin/env bash
# Étape 21 : un étudiant par étape de la recherche de stage, pour la page « Statuts des étudiants » du gestionnaire
#   Noah Pelletier      Sans CV
#   Laurence Morissette CV en attente de validation
#   Lebron James        CV refusé
#   Jérémie Paquette    Sans candidature
#   Chloé Bergeron      Sans convocation d'entrevue
#   Gabriel Morin       Entrevue à venir
#   Camille Bélanger    Entrevue effectuée, en attente de la réponse d'embauche
#   Emma Lavoie         Offre reçue, en attente de sa réponse
#   Olivier Côté        Stage trouvé : contrat à signer
# Samuel (contrat signé) et Léa (compte en attente) complètent la liste pendant la démo.
# Aucun n'est en informatique, sauf Noah qui n'a rien déposé : le parcours de Samuel et de Sophie n'en voit aucun.
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

REJECTION_COMMENT="Ton CV ne décrit pas tes expériences en marketing et contient plusieurs fautes. Corrige-le, puis dépose une nouvelle version."
PAST_INTERVIEW_DATE="2026-11-26 10:00"

interview() { # interview <employeur> <mot de passe> <étudiant> <mot de passe> <titre de l'offre> <convocation JSON> <détails de la rencontre>
  local token application_id interview_id
  token=$(login "$1" "$2")
  application_id=$(application_id_of "$3" "$5")
  [[ -n "$application_id" ]] || fail "candidature de $3 pour « $5 » introuvable"
  post_json "$API/employer/applications/$application_id/interview" "$6" "$token"

  token=$(login "$3" "$4")
  interview_id=$(get_json "$API/student/interviews" "$token" | id_where meetingDetails "$7")
  [[ -n "$interview_id" ]] || fail "entrevue de $3 introuvable"
  request PUT "$API/student/interviews/$interview_id/accept" "$token"
}

log "Étudiants"
student Noah     Pelletier   2290123 noah.pelletier@claurendeau.qc.ca      'Noah2026!'     COMPUTER_SCIENCE
student Laurence Morissette  2345678 laurence.morissette@claurendeau.qc.ca 'Laurence2026!' MARKETING
student Lebron   James       2323236 lebron.james@claurendeau.qc.ca        'Lebron2026!'   MARKETING
student Jérémie  Paquette    2334567 jeremie.paquette@claurendeau.qc.ca    'Jeremie2026!'  ELECTRICAL_ENGINEERING
student Chloé    Bergeron    2278901 chloe.bergeron@claurendeau.qc.ca      'Chloe2026!'    MARKETING
student Gabriel  Morin       2289012 gabriel.morin@claurendeau.qc.ca       'Gabriel2026!'  NURSING
student Camille  Bélanger    2312345 camille.belanger@claurendeau.qc.ca    'Camille2026!'  ELECTRICAL_ENGINEERING
student Emma     Lavoie      2256789 emma.lavoie@claurendeau.qc.ca         'Emma2026!'     CIVIL_ENGINEERING
student Olivier  Côté        2267890 olivier.cote@claurendeau.qc.ca        'Olivier2026!'  ELECTRICAL_ENGINEERING

log "Employeurs"
employer Julie    Gauthier julie.gauthier@constructionrivesud.com     'Julie123@'    "Construction Rive-Sud"          CIVIL_ENGINEERING      4505550122
employer Patrick  Leblanc  patrick.leblanc@electrosystemes.com        'Patrick123@'  "Électro Systèmes"               ELECTRICAL_ENGINEERING 4505550133
employer Isabelle Fortin   isabelle.fortin@agencecreamedia.com        'Isabelle123@' "Agence Créa Média"              MARKETING              5145550144
employer Nathalie Girard   nathalie.girard@cliniquesantelongueuil.com 'Nathalie123@' "Clinique Santé Longueuil"       NURSING                4505550155
employer Karim    Haddad   karim.haddad@controlesbrossard.com         'Karim123@'    "Contrôles Industriels Brossard" ELECTRICAL_ENGINEERING 4505550166

MANAGER_TOKEN=$(login "$MANAGER_EMAIL" "$MANAGER_PASSWORD")
[[ -n "$MANAGER_TOKEN" ]] || fail "connexion du gestionnaire impossible"

log "CV, lettre et relevé"
T=$(login laurence.morissette@claurendeau.qc.ca 'Laurence2026!'); upload_cv "$T" CV_Laurence_Morissette.pdf
T=$(login lebron.james@claurendeau.qc.ca 'Lebron2026!');          upload_cv "$T" CV_Lebron_James.pdf
T=$(login jeremie.paquette@claurendeau.qc.ca 'Jeremie2026!');     upload_cv "$T" CV_Jeremie_Paquette.pdf
T=$(login chloe.bergeron@claurendeau.qc.ca 'Chloe2026!');         upload_cv "$T" CV_Chloe_Bergeron.pdf
upload_cover_letter "$T" Lettre_Chloe_Bergeron_Crea_Media.pdf
T=$(login gabriel.morin@claurendeau.qc.ca 'Gabriel2026!');        upload_cv "$T" CV_Gabriel_Morin.pdf
T=$(login camille.belanger@claurendeau.qc.ca 'Camille2026!');     upload_cv "$T" CV_Camille_Belanger.pdf
T=$(login emma.lavoie@claurendeau.qc.ca 'Emma2026!');             upload_cv "$T" CV_Emma_Lavoie.pdf
upload_transcript "$T" Releve_Emma_Lavoie.pdf
T=$(login olivier.cote@claurendeau.qc.ca 'Olivier2026!');         upload_cv "$T" CV_Olivier_Cote.pdf

log "Gestionnaire : CV approuvés, sauf celui de Laurence (en attente) et celui de Lebron (refusé)"
for cv in CV_Jeremie_Paquette.pdf CV_Chloe_Bergeron.pdf CV_Gabriel_Morin.pdf CV_Camille_Belanger.pdf \
          CV_Emma_Lavoie.pdf CV_Olivier_Cote.pdf; do
  cv_id=$(get_json "$API/manager/cvs" "$MANAGER_TOKEN" | id_where fileName "$cv")
  [[ -n "$cv_id" ]] || fail "CV $cv introuvable"
  request PUT "$API/manager/cvs/$cv_id/approve" "$MANAGER_TOKEN"
done
cv_id=$(get_json "$API/manager/cvs" "$MANAGER_TOKEN" | id_where fileName CV_Lebron_James.pdf)
[[ -n "$cv_id" ]] || fail "CV CV_Lebron_James.pdf introuvable"
put_json "$API/manager/cvs/$cv_id/reject" "{\"comment\":\"$REJECTION_COMMENT\"}" "$MANAGER_TOKEN"

log "Offres de stage approuvées"
T=$(login julie.gauthier@constructionrivesud.com 'Julie123@')
internship "$T" "$(cat <<'JSON'
{
  "title": "Stagiaire en estimation de coûts",
  "description": "Construction Rive-Sud prépare ses soumissions pour des projets résidentiels de l'hiver 2027.\n\nTâches :\n- Faire des relevés de quantités à partir des plans\n- Préparer des estimations de coûts dans Excel\n- Participer aux visites de chantier avec l'estimateur\n\nProfil recherché : rigueur, aisance avec la lecture de plans et les chiffriers.",
  "requiredSkills": "Lecture de plans, Excel, AutoCAD, Estimation",
  "durationInWeeks": 8, "location": "Brossard", "workMode": "IN_PERSON",
  "startDate": "2027-01-11", "applicationDeadline": "2026-12-18",
  "compensationAmount": 22.00, "compensationNegotiable": false
}
JSON
)"
T=$(login patrick.leblanc@electrosystemes.com 'Patrick123@')
internship "$T" "$(cat <<'JSON'
{
  "title": "Technicien en automatisation",
  "description": "Électro Systèmes conçoit des panneaux de contrôle pour l'industrie agroalimentaire.\n\nTâches :\n- Programmer et tester des automates\n- Participer à la mise en service chez les clients\n- Mettre à jour les schémas électriques\n\nProfil recherché : connaissances en automatisation et respect des règles de sécurité.",
  "requiredSkills": "Automates programmables, Studio 5000, Lecture de schémas, Cadenassage",
  "durationInWeeks": 14, "location": "Saint-Hyacinthe", "workMode": "IN_PERSON",
  "startDate": "2027-01-18", "applicationDeadline": "2026-12-18",
  "compensationAmount": 24.00, "compensationNegotiable": false
}
JSON
)"
T=$(login isabelle.fortin@agencecreamedia.com 'Isabelle123@')
internship "$T" "$(cat <<'JSON'
{
  "title": "Stagiaire en marketing numérique",
  "description": "Agence Créa Média accompagne des PME dans leur présence en ligne.\n\nTâches :\n- Créer du contenu pour Instagram, Facebook et LinkedIn\n- Planifier les publications des clients\n- Analyser les résultats des campagnes publicitaires\n\nProfil recherché : créativité, bonne plume et intérêt pour les données.",
  "requiredSkills": "Réseaux sociaux, Google Analytics, Canva, Rédaction",
  "durationInWeeks": 10, "location": "Montréal", "workMode": "HYBRID",
  "startDate": "2027-01-25", "applicationDeadline": "2026-12-18",
  "compensationAmount": null, "compensationNegotiable": true
}
JSON
)"
T=$(login nathalie.girard@cliniquesantelongueuil.com 'Nathalie123@')
internship "$T" "$(cat <<'JSON'
{
  "title": "Externat en soins infirmiers",
  "description": "La Clinique Santé Longueuil offre des soins de première ligne à plus de 8 000 patients.\n\nTâches :\n- Accueillir les patients et prendre les signes vitaux\n- Assister l'infirmière clinicienne lors des prélèvements et des vaccinations\n- Faire l'enseignement de base au patient\n\nProfil recherché : étudiant(e) en soins infirmiers ayant complété ses stages en milieu hospitalier.",
  "requiredSkills": "Signes vitaux, Prévention des infections, RCR, Communication",
  "durationInWeeks": 8, "location": "Longueuil", "workMode": "IN_PERSON",
  "startDate": "2027-01-11", "applicationDeadline": "2026-12-18",
  "compensationAmount": 21.00, "compensationNegotiable": false
}
JSON
)"
T=$(login karim.haddad@controlesbrossard.com 'Karim123@')
internship "$T" "$(cat <<'JSON'
{
  "title": "Technicien en instrumentation et contrôle",
  "description": "Contrôles Industriels Brossard installe et entretient les systèmes de contrôle des usines de la Rive-Sud.\n\nTâches :\n- Étalonner les capteurs et les transmetteurs\n- Programmer des automates et des écrans d'opérateur\n- Participer à la mise en service chez les clients\n\nProfil recherché : intérêt pour l'instrumentation et souci de la sécurité.",
  "requiredSkills": "Instrumentation 4-20 mA, Régulation PID, Automates programmables, Lecture de schémas",
  "durationInWeeks": 12, "location": "Brossard", "workMode": "IN_PERSON",
  "startDate": "2027-01-18", "applicationDeadline": "2026-12-18",
  "compensationAmount": 23.00, "compensationNegotiable": false
}
JSON
)"
for title in "Stagiaire en estimation de coûts" "Technicien en automatisation" "Stagiaire en marketing numérique" \
             "Externat en soins infirmiers" "Technicien en instrumentation et contrôle"; do
  internship_id=$(get_json "$API/manager/internships/pending" "$MANAGER_TOKEN" -H 'Accept-Language: fr' | id_where title "$title")
  [[ -n "$internship_id" ]] || fail "offre « $title » introuvable"
  request PUT "$API/manager/internships/$internship_id/approve" "$MANAGER_TOKEN"
done

log "Candidatures"
apply chloe.bergeron@claurendeau.qc.ca   'Chloe2026!'   "Stagiaire en marketing numérique"          CV_Chloe_Bergeron.pdf \
      Lettre_Chloe_Bergeron_Crea_Media.pdf
apply gabriel.morin@claurendeau.qc.ca    'Gabriel2026!' "Externat en soins infirmiers"              CV_Gabriel_Morin.pdf
apply camille.belanger@claurendeau.qc.ca 'Camille2026!' "Technicien en automatisation"              CV_Camille_Belanger.pdf
apply emma.lavoie@claurendeau.qc.ca      'Emma2026!'    "Stagiaire en estimation de coûts"          CV_Emma_Lavoie.pdf \
      "" Releve_Emma_Lavoie.pdf
apply olivier.cote@claurendeau.qc.ca     'Olivier2026!' "Technicien en instrumentation et contrôle" CV_Olivier_Cote.pdf

log "Entrevue à venir de Gabriel"
interview nathalie.girard@cliniquesantelongueuil.com 'Nathalie123@' gabriel.morin@claurendeau.qc.ca 'Gabriel2026!' \
  "Externat en soins infirmiers" "$(cat <<'JSON'
{
  "message": "Bonjour Gabriel, votre CV nous intéresse. Nous aimerions vous rencontrer et vous faire visiter la clinique.",
  "interviewDate": "2026-12-10T09:30:00",
  "meetingType": "IN_PERSON",
  "meetingDetails": "Clinique Santé Longueuil, 2100 boulevard Roland-Therrien, Longueuil, réception du 2e étage"
}
JSON
)" "Clinique Santé Longueuil, 2100 boulevard Roland-Therrien, Longueuil, réception du 2e étage"

log "Entrevue passée de Camille, sans réponse d'embauche"
interview patrick.leblanc@electrosystemes.com 'Patrick123@' camille.belanger@claurendeau.qc.ca 'Camille2026!' \
  "Technicien en automatisation" "$(cat <<'JSON'
{
  "message": "Bonjour Camille, votre parcours en automatisation nous intéresse. Pouvons-nous en discuter en visioconférence?",
  "interviewDate": "2026-12-09T10:00:00",
  "meetingType": "ONLINE",
  "meetingDetails": "https://meet.example.com/electro-systemes-camille"
}
JSON
)" "https://meet.example.com/electro-systemes-camille"
# L'API refuse une entrevue dans le passé : elle est reculée dans la base, une fois acceptée
sql "UPDATE interview
     SET interview_date = '$PAST_INTERVIEW_DATE'
     WHERE meeting_details = 'https://meet.example.com/electro-systemes-camille';"

log "Offre d'embauche faite à Emma, sans réponse"
offer julie.gauthier@constructionrivesud.com 'Julie123@' emma.lavoie@claurendeau.qc.ca "Stagiaire en estimation de coûts"

log "Olivier accepte l'offre de Karim : le contrat attend les signatures"
offer        karim.haddad@controlesbrossard.com 'Karim123@' olivier.cote@claurendeau.qc.ca "Technicien en instrumentation et contrôle"
accept_offer olivier.cote@claurendeau.qc.ca 'Olivier2026!' "Technicien en instrumentation et contrôle"

# Ces étudiants servent de décor : leurs notifications sont déjà lues, la cloche ne montre que ce qui se passe en direct.
# À lancer avant la démo en direct.
log "Notifications de ces étapes marquées lues"
sql "UPDATE notification SET status = 'READ' WHERE status = 'UNREAD';"
