/* Export de tous les exercices d'Ardoise en Markdown.
   Lit directement web/src/app.js (listes de leçons, banque de mots, générateurs), sans rien modifier.
   Usage, depuis la racine du dépôt :  node export/export-exercices.js  > export/exercices.md
   Les exemples sont tirés au hasard avec une graine fixe : deux exports du même code donnent le même fichier. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = fs.readFileSync(path.join(__dirname, '..', 'web', 'src', 'app.js'), 'utf8');

const slice = (from, to) => { const a = SRC.indexOf(from), b = SRC.indexOf(to, a + 1);
  if (a < 0 || b < 0) throw new Error('Repère introuvable dans app.js : ' + (a < 0 ? from : to)); return SRC.slice(a, b); };
const line = start => { const a = SRC.indexOf(start); if (a < 0) throw new Error('Repère introuvable : ' + start); return SRC.slice(a, SRC.indexOf('\n', a)); };

/* Ce que le jeu fournit ailleurs (affichage, sauvegarde) : remplacé par des bouchons inertes. */
const stub = new Proxy(function () { return stub; }, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : stub, set: () => true });
const code = [
  slice('const A = {', '\n\n'),
  slice('const hex2 =', '\n'), line('const mix ='), line('const range ='), line('const pos ='),
  line('const shuffle ='), line('const pick ='), line('const rnd ='),
  'const iconSvg = () => "", $ = () => stub, all = () => [stub], CP = () => ({name:"Pompon"}), NOM = () => "";',
  slice('const READ = [', 'function startMission'),
  slice('const PICS = {', 'function renderExercise'),
  line('const PERIODES ='),
  slice('const MONDES = [', 'const MLAB'),
  'this.X = {READ, PALIERS, LECONS, LV, MOTS, MOTS_LV, motNiveau, GEN, MATHS, MV, known, recent, GL, SV, SC, gSay, PERIODES, MONDES, lecon, leconMath, LECON_MOIS, MATH_MOIS};',
].join('\n');

let seed = 20261217;
const rand = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ctx = { store: {}, stub, console, Math: Object.create(Math, { random: { value: rand } }) };
vm.createContext(ctx); vm.runInContext(code, ctx);
const { READ, PALIERS, LECONS, LV, MOTS, MOTS_LV, motNiveau, GEN, MATHS, known, recent, GL, SV, SC, gSay, PERIODES, MONDES, LECON_MOIS, MATH_MOIS } = ctx.X;
const store = ctx.store;

/* ---------- outils ---------- */
const cell = s => String(s == null ? '' : s).replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
const row = cols => '| ' + cols.map(cell).join(' | ') + ' |';
const table = (head, rows) => [row(head), '|' + head.map(() => '---').join('|') + '|'].concat(rows.map(row)).join('\n');
const list = a => a.length ? a.join(', ') : '—';
const uniq = a => a.filter((x, i) => a.indexOf(x) === i);
const pad = n => (n < 10 ? '0' : '') + n;
const periodeL = i => PERIODES.findIndex(p => i >= p[0] && i <= p[1]) + 1;
const txt = o => cell(o.html) || o.say;   /* ce qui est écrit sur la case */
const goodOf = ex => txt(ex.opts.filter(o => o.good)[0]);
const others = ex => ex.opts.filter(o => !o.good).map(txt);
/* nombre de cases le plus petit et le plus grand sur 300 tirages */
const nbCases = f => { const n = []; for (let k = 0; k < 300; k++) n.push(f().opts.length); const a = Math.min.apply(null, n), b = Math.max.apply(null, n); return a === b ? '' + a : a + ' à ' + b; };
const HIDDEN = ['es','et','ë','eau','om','ê','yn','ym','sc','œu'];   /* graphèmes jamais proposés seuls (voir known() dans app.js) */
const MOIS = ['septembre','octobre','novembre','décembre','janvier','février','mars','avril','mai','juin'];
const alertes = [], choix = [];

/* ---------- Lecture : une ligne par leçon et par type ---------- */
const TYPES_L = { son: 1, syllabe: 2, mot: 3 };
const lectRows = [];
LECONS.forEach((L, i) => {
  store.lecon = L[0];
  const K = known(), R = recent(), per = periodeL(i), num = pad(i + 1);
  const cs = SC.filter(c => K.indexOf(c) >= 0), vs = SV.filter(v => K.indexOf(v) >= 0);
  const pool = Object.keys(MOTS_LV).filter(w => MOTS_LV[w] <= i), neuf = pool.filter(w => MOTS_LV[w] === i);
  const fresh = pool.filter(w => MOTS_LV[w] >= i - 5);
  const nouveaux = L[1].length ? L[1].join(', ') : '(groupes de consonnes : fr, pl, tr…)';
  const base = (t, decl) => ['L' + TYPES_L[t] + '.' + num, 'Lecture', 'P' + per + ' · ' + MONDES[per - 1].nom, (i + 1) + '. ' + L[0], nouveaux, L[2], t, decl];

  /* T1 son */
  const exS = GEN.son(), nOpt = nbCases(() => GEN.son());
  if (nOpt !== '4') (vs.length < 4 && !cs.length ? choix : alertes).push(`Leçon ${L[0]} (son) : ${nOpt} cases au lieu de 4${vs.length < 4 && !cs.length ? ` (seuls ${vs.length} sons sont connus)` : ''}.`);
  lectRows.push(base('son', 'Son de la leçon atteinte et des 5 précédentes').concat([
    list(R), list(K), nOpt, exS.speech, `${goodOf(exS)} parmi ${list(others(exS))}`, exS.hint1(), exS.hint2()]));

  /* T2 syllabe */
  if (!cs.length) {
    choix.push(`Leçon ${L[0]} : aucune consonne vue, la syllabe et le mot sont remplacés par un exercice « son ».`);
    lectRows.push(base('syllabe', 'Remplacé par un exercice « son » (aucune consonne vue)').concat(['—', '—', '—', '—', '—', '—', '—']));
    lectRows.push(base('mot', 'Remplacé par un exercice « son » (aucune consonne vue)').concat(['—', '—', '—', '—', '—', '—', '—']));
    return;
  }
  const exY = GEN.syllabe(), csU = cs;
  const nSyl = csU.length * vs.length, nY = nbCases(() => GEN.syllabe());
  if (nY !== '4') alertes.push(`Leçon ${L[0]} (syllabe) : ${nY} cases au lieu de 4.`);
  lectRows.push(base('syllabe', `${nSyl} syllabes possibles (consonne + voyelle vues)`).concat([
    'consonnes : ' + list(csU), 'voyelles : ' + list(vs), nY, exY.speech,
    `${goodOf(exY)} parmi ${list(others(exY))}`, exY.hint1(), exY.hint2()]));

  /* T3 mot */
  if (pool.length < 4) {
    choix.push(`Leçon ${L[0]} (mot) : ${pool.length} mot(s) lisible(s), l'exercice « mot » est remplacé par une syllabe.`);
    lectRows.push(base('mot', 'Remplacé par une syllabe (moins de 4 mots lisibles)').concat([
      list(pool), '—', '—', '—', '—', '—', '—']));
  } else {
    const exM = GEN.mot();
    lectRows.push(base('mot', `${pool.length} mots lisibles, dont ${neuf.length} nouveaux ; 65 % du temps un mot récent (${fresh.length})`).concat([
      'nouveaux : ' + list(neuf), `les ${pool.length} mots des leçons 1 à ${i + 1}`, nbCases(() => GEN.mot()), exM.speech,
      `${goodOf(exM)} parmi ${list(others(exM))}`, exM.hint1(), exM.hint2()]));
  }
});

/* Refaire une pierre (OK sur une pierre du chemin) : son ciblé sur les graphèmes de cette leçon */
const pierreRows = LECONS.map((L, i) => { store.lecon = L[0];
  const gs = L[1].filter(g => HIDDEN.indexOf(g) < 0);
  return ['L4.' + pad(i + 1), 'P' + periodeL(i), (i + 1) + '. ' + L[0], gs.length ? 'son' : 'son (sons récents)',
    gs.length ? list(gs) : '— (aucun graphème : son au hasard)', gs.length ? 'les mêmes + 3 sons connus au hasard' : 'sons connus']; });

/* Test de placement : première mission de lecture */
const palRows = PALIERS.map((P, k) => { const ex = GEN[P.t](P);
  return ['P' + (k + 1), P.t, P.t === 'son' ? 'cibles : ' + list(P.tg) + ' · choix parmi : ' + list(P.pool) : 'consonnes : ' + list(P.c) + ' · voyelles : ' + list(P.v),
    P.pass, ex.speech]; });

/* ---------- Calcul : une ligne par niveau ---------- */
const genIds = uniq(MATHS.map(m => m[4]));
const declCount = {};
const calcRows = MATHS.map((m, i) => {
  const t = genIds.indexOf(m[4]) + 1; declCount[t] = (declCount[t] || 0) + 1;
  const N = 3000, ans = [], qs = [];
  for (let k = 0; k < N; k++) { const ex = GEN[m[4]](m[5]); ans.push(+goodOf(ex)); qs.push(ex.speech + ' = ' + goodOf(ex) + ' ' + cell(ex.visual).replace(/\?/g, '')); }
  const ex = GEN[m[4]](m[5]), dq = uniq(qs);
  const nOpt = nbCases(() => GEN[m[4]](m[5]));
  if (nOpt !== '4') alertes.push(`Calcul ${m[0]} : ${nOpt} cases au lieu de 4.`);
  const ex2 = []; for (let k = 0; k < 40 && ex2.length < 3; k++) { const q = GEN[m[4]](m[5]).speech; if (ex2.indexOf(q) < 0) ex2.push(q); }
  return ['C' + t + '.' + declCount[t], 'Calcul', 'P' + m[1] + ' · ' + MONDES[m[1] - 1].nom, (i + 1) + '. ' + m[0], m[2], m[3], m[4],
    JSON.stringify(m[5]) === '{}' ? '—' : JSON.stringify(m[5]).replace(/"/g, ''),
    `de ${Math.min.apply(null, ans)} à ${Math.max.apply(null, ans)}`, dq.length + (dq.length >= N * 0.9 ? '+' : ''), nOpt,
    cell(ex.prompt), ex2.join(' / '), `${goodOf(ex)} parmi ${list(others(ex))}`, ex.hint1(), ex.hint2()];
});

/* Mots de la banque que l'analyseur refuse, et doublons */
const refuses = MOTS.filter(w => motNiveau(w) == null), doublons = uniq(MOTS.filter((w, i) => MOTS.indexOf(w) !== i));
if (refuses.length) alertes.push(`Mots de la banque jamais proposés (illisibles pour l'analyseur) : ${list(refuses)}.`);
if (doublons.length) alertes.push(`Mots en double dans la banque : ${list(doublons)}.`);

/* ---------- Sortie ---------- */
const out = [];
out.push(`# Ardoise : tous les exercices

Export automatique de \`web/src/app.js\`. Ne pas modifier à la main : relancer \`node export/export-exercices.js > export/exercices.md\`.
Les exemples (consignes, réponses, indices) sont tirés au hasard avec une graine fixe ; dans le jeu, chaque exercice est retiré au sort à chaque fois.

## Comment se compose une mission

- 5 exercices. Lecture : un exemplaire de chaque type (son, syllabe, mot) puis 2 au hasard. Calcul : 5 niveaux tirés, 65 % du temps parmi les 3 derniers niveaux atteints, sinon n'importe quel niveau déjà vu. Mélange : 3 lecture + 2 calcul ou l'inverse, en alternance.
- En principe 4 cases-réponses (exceptions listées dans « Points à vérifier »). Une erreur donne l'indice 1, une deuxième erreur l'indice 2.
- Le niveau suit la **leçon atteinte** (lecture) et le **niveau atteint** (calcul), pas la pierre sur laquelle on se trouve. Sans réglage, il est supposé d'après le mois : lecture ${MOIS.map((m, k) => m + ' = ' + LECON_MOIS[k]).join(', ')} ; calcul ${MOIS.map((m, k) => m + ' = ' + MATH_MOIS[k]).join(', ')}.
- Adaptation : 2 séances sans faute = niveau suivant ; 2 séances sous 50 % = niveau précédent.
- Révision invisible : une leçon ratée devient « fragile » et revient (1 à 2 exercices sur 5) jusqu'à 3 réussites du premier coup d'affilée. En lecture, c'est un exercice « son » sur les graphèmes de cette leçon (comme L4).
- Graphèmes jamais proposés seuls (trop rares ou même son qu'un autre) : ${HIDDEN.join(', ')}.

## Numérotation

- **L1.xx** son, **L2.xx** syllabe, **L3.xx** mot : xx = numéro de la leçon (01 à ${LECONS.length}).
- **L4.xx** : « refaire une pierre » du chemin (son ciblé sur la leçon xx).
- **P1 à P${PALIERS.length}** : test de placement (première mission de lecture).
- **Cn.d** calcul : n = type d'exercice (générateur), d = déclinaison (réglage) ; ${MATHS.length} niveaux au total.

## Types d'exercices

${table(['Type', 'Typologie', 'Consigne affichée', 'Ce qui est montré', 'Bonne réponse', 'Distracteurs'], [
  ['L1 son', 'Lecture', cell(GEN.son().prompt), 'Haut-parleur : le son est dit', 'Le graphème entendu', '3 autres graphèmes déjà vus'],
  ['L2 syllabe', 'Lecture', cell(GEN.syllabe().prompt), 'Consonne + voyelle = ?', 'La syllabe', 'Même consonne avec 2 autres voyelles, autre consonne avec la même voyelle'],
  ['L3 mot', 'Lecture', 'Écoute le mot. Trouve-le !', 'Haut-parleur : le mot est dit', 'Le mot', 'Mots lisibles qui commencent pareil ou ont presque la même longueur'],
  ['C (tous)', 'Calcul', 'Selon le niveau (voir tableau Calcul)', 'Objets, barres de dizaines, cases ou histoire', 'Le nombre', 'Nombres voisins (±1, ±2) ; ±10 et chiffres inversés pour les dizaines'],
])}

## Lecture (${lectRows.length} exercices : ${LECONS.length} leçons × 3 types)

Colonnes « Cibles » et « Choix » : pour L1, sons qui peuvent être demandés / sons parmi lesquels les distracteurs sont tirés ; pour L2, consonnes / voyelles ; pour L3, nouveaux mots de la leçon / tous les mots lisibles.

${table(['N°', 'Typologie', 'Période', 'Leçon', 'Graphèmes nouveaux', 'Mot-repère', 'Type', 'Déclinaison', 'Cibles', 'Choix', 'Nb de cases', 'Consigne dite (exemple)', 'Réponse (exemple)', 'Indice 1 (exemple)', 'Indice 2 (exemple)'], lectRows)}

## Lecture : refaire une pierre (L4)

${table(['N°', 'Période', 'Leçon', 'Type', 'Sons ciblés', 'Distracteurs'], pierreRows)}

## Test de placement (première mission de lecture)

Le compagnon demande de l'aide sur des sons de plus en plus avancés ; dès qu'il y a une erreur, le test s'arrête et la leçon atteinte est celle du palier précédent.

${table(['N°', 'Type', 'Contenu', 'Leçon atteinte si réussi', 'Consigne dite (exemple)'], palRows)}

## Calcul (${calcRows.length} niveaux)

« Variantes » : nombre de combinaisons consigne + bonne réponse trouvées sur 3 000 tirages (+ = presque toutes différentes).

${table(['N°', 'Typologie', 'Période', 'Niveau', 'Intitulé court', 'Intitulé long', 'Générateur', 'Réglage', 'Bonne réponse', 'Variantes (consigne + réponse)', 'Nb de cases', 'Consigne affichée', 'Consignes dites (exemples)', 'Réponse (exemple)', 'Indice 1 (exemple)', 'Indice 2 (exemple)'], calcRows)}

## Points à vérifier

${alertes.length ? alertes.map(a => '- ' + a).join('\n') : '- Rien à signaler.'}

## Choix validés

${choix.map(a => '- ' + a).join('\n')}
`);
process.stdout.write(out.join('\n'));
