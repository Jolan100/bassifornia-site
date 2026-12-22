/** Une ligne de tombola_participants() (06_tombola.sql). */
export type Participant = {
  numero: number;
  pseudo: string;
  specialite: string | null;
  email: string;
  pris_le: string;
};

/** La date du jour à Paris, au format de la base (« 2027-02-09 »). */
export function aujourdhui() {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" });
}

/** « 2027-02-09 » → « mardi 9 février ». */
export function jourEnClair(jour: string) {
  return new Date(`${jour}T12:00:00Z`).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
}

/** 7 → « 007 ». */
export function numeroTicket(numero: number) {
  return String(numero).padStart(3, "0");
}
