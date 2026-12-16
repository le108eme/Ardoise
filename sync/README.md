# Sauvegarde partagée (code famille)

Petit service Cloudflare (Worker + base D1, plan gratuit) qui garde la progression de l'enfant
pour qu'elle soit la même sur la télé et l'iPad. Aucune donnée d'enfant dans ce dépôt.

- `worker.js` : le Worker (lecture et écriture d'une fiche par code famille à 9 chiffres).
- `schema.sql` : la table à créer dans la base D1 `ardoise`, liée au Worker sous le nom `DB`.
- Dans le jeu : Suivi > Appareils. Créer un code sur le premier appareil, l'entrer sur les autres.
  La progression déjà présente sur un appareil est fusionnée, jamais écrasée. Le profil Admin n'est pas partagé.
- L'adresse du Worker est dans `web/src/app.js` (`SYNC_URL`).
