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

   [À CONFIRMER] avec le gérant : la fiche Google indique
   6h30–18h, l'office de tourisme indique 7h30–20h.
   Quand c'est confirmé, passer « aConfirmer » à false.
   ========================================================= */

window.HORAIRES = {
  aConfirmer: true,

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
  moments: {
    midi: "11:30",
    apresMidi: "14:30"
  }
};
