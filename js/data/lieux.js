// Villes (clochers) où servent les servants et servantes. Référentiel géré par l'admin.
// C'est le LIEU DE SERVICE, pas l'adresse de l'enfant (aucune adresse personnelle n'est enregistrée).
export const LIEUX = [
  { id: 'lieusaint', nom: 'Lieusaint' },
  { id: 'moissy-cramayel', nom: 'Moissy-Cramayel' },
];

export const nomLieu = (id) => LIEUX.find((l) => l.id === id)?.nom ?? '—';
