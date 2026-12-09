/* =========================================================
   HORAIRES DU CROISSANT ROSE
   ---------------------------------------------------------
   C'est ICI que l'on modifie les horaires d'ouverture.
   Tout le site s'en sert : le badge « Ouvert maintenant »,
   le tableau des horaires et la rubrique « En ce moment ».

   - Écrire les heures au format "HH:MM" (ex. "06:30", "18:00").
   - Pour un jour de fermeture, mettre : null
   - Les jours sont numérotés comme en informatique :
     0 = dimanche, 1 = lundi, 2 = mardi ... 6 = samedi.

   Horaires repris de la fiche Google (6h30–18h, fermé le dimanche).
   ========================================================= */

window.HORAIRES = {
  aConfirmer: false,

  // Fuseau horaire du café (ne pas changer) : un touriste qui
  // consulte le site depuis New York voit quand même l'heure de Grasse.
  fuseau: "Europe/Paris",

  jours: {
    1: { ouverture: "06:30", fermeture: "18:00" }, // lundi
    2: { ouverture: "06:30", fermeture: "18:00" }, // mardi
    3: { ouverture: "06:30", fermeture: "18:00" }, // mercredi
    4: { ouverture: "06:30", fermeture: "18:00" }, // jeudi
    5: { ouverture: "06:30", fermeture: "18:00" }, // vendredi
    6: { ouverture: "06:30", fermeture: "18:00" }, // samedi
    0: null                                        // dimanche : fermé
  },

  // Découpage de la journée pour la rubrique « En ce moment ».
  // Avant "midi" = le matin ; entre "midi" et "apresMidi" = le midi ;
  // après "apresMidi" = l'après-midi.
  // Fermetures exceptionnelles, au format "AAAA-MM-JJ".
  // Le site les affiche tout seul jusqu'au jour J, puis les oublie.
  fermetures: ["2026-12-25", "2026-12-26"],

  moments: {
    midi: "11:30",
    apresMidi: "14:30"
  }
};
