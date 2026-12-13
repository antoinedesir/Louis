/* Banque de mots et de phrases pour le test de français de décembre 2026.
   Les mots viennent de la fiche « Orthographe : dictée CM2 » et du cahier de Louis
   (groupes nominaux, déterminants), plus quelques ajouts dans le même esprit. */

const NATURES = {
  nom: { label: 'Nom', tip: 'Un nom désigne une personne, un animal, une chose ou une idée. On peut mettre « un », « une » ou « des » devant.' },
  verbe: { label: 'Verbe', tip: 'Un verbe se conjugue : je…, tu…, nous…' },
  adj: { label: 'Adjectif', tip: 'Un adjectif donne une précision sur le nom et s’accorde avec lui.' },
  ad: { label: 'Article défini', tip: 'Les articles définis : le, la, l’, les — et aussi au, du, aux.' },
  ai: { label: 'Article indéfini', tip: 'Les articles indéfinis : un, une, des.' },
  dd: { label: 'Déterminant démonstratif', tip: 'Les déterminants démonstratifs montrent : ce, cet, cette, ces.' },
  dp: { label: 'Déterminant possessif', tip: 'Les déterminants possessifs disent à qui c’est : mon, ton, son, ma, ta, sa, mes, tes, ses, notre, votre, leur, nos, vos, leurs.' }
};

/* Mots seuls (fiche de dictée, semaines 1 à 20, + ajouts). */
const WORDS = {
  nom: `loisir casque gaz aveu gibier crise parfum empire morceau vapeur émotion gorge auteur bougie
    président fossé ruisseau brouillard ticket prince production art caisse tas règlement affiche riz
    attitude croix drapeau discours signal poteau clou fusil moineau instant sang hibou état intérêt
    verglas quart étang sommet repos outil impôt bruit éclat aliment miette échelle industrie chauffage
    espoir terrain buisson sanglot témoin œuvre chiffre instrument rayon épreuve angoisse bond douleur
    aiguille condition excuse service ardeur enfance princesse baguette fillette navire paysage canot
    costume casquette bandoulière pistolet biceps table`,
  verbe: `changer agir composer confondre accomplir jeter permettre enjamber dresser avertir frapper
    regretter effacer interroger élargir hésiter assurer atteindre bâtir éduquer accrocher prononcer
    falloir juger agiter crier ronger briller payer copier perdre enfermer réveiller cueillir corriger
    affronter partir causer appuyer conclure exister descendre arracher demeurer décrire arroser
    apercevoir désigner étouffer expliquer guérir effiler offrir assoir`,
  adj: `élégant léger deuxième muet pareil éternel grossier sérieux brutal laid entier roux nerveux
    précis social dangereux immobile national curieux imprudent courageux exact absent étrange
    remarquable moindre désagréable favorable proche minuscule immense démodé sinistre prudent large`
};

/* Mots qui peuvent avoir deux natures : les deux réponses sont acceptées. */
const DOUBLE = `public seconde supérieur fidèle humain adversaire arbitre patient mendiant aveugle
  ouvrier secrétaire vif moyen commun sourd`;

/* Mots dans un groupe nominal : le mot entre crochets est celui dont on cherche la nature. */
const IN_CONTEXT = [
  ['[sa] tête', 'dp'], ['[ses] biceps', 'dp'], ['[l’]étranger', 'ad'], ['[mes] parents', 'dp'],
  ['[ce] type', 'dd'], ['[un] jean trop large', 'ai'], ['un jean trop [large]', 'adj'],
  ['[des] baskets démodées', 'ai'], ['des baskets [démodées]', 'adj'], ['des [baskets] démodées', 'nom'],
  ['[des] personnages minuscules', 'ai'], ['des personnages [minuscules]', 'adj'],
  ['[une] immense table', 'ai'], ['une [immense] table', 'adj'], ['une immense [table]', 'nom'],
  ['[la] baguette de la fillette', 'ad'], ['la baguette de la [fillette]', 'nom'],
  ['la langue [du] pays', 'ad'], ['[la] langue du pays', 'ad'],
  ['[le] bouton de la porte', 'ad'], ['le sommet de [sa] tête', 'dp'],
  ['[une] casquette à visière', 'ai'], ['la crosse de [mon] pistolet', 'dp'],
  ['le pont [du] navire', 'ad'], ['le paysage de [cette] île sinistre', 'dd'],
  ['le paysage de cette île [sinistre]', 'adj'], ['[les] rames du canot', 'ad'],
  ['[ton] costume de golf', 'dp'], ['un [grand] pas prudent', 'adj'], ['une [belle] énergie', 'adj'],
  ['des [petits] trous', 'adj'], ['[ces] hiboux', 'dd'], ['[cet] instant', 'dd'], ['[cette] émotion', 'dd'],
  ['[ce] brouillard', 'dd'], ['[ces] affiches', 'dd'], ['[cet] outil', 'dd'],
  ['[notre] drapeau', 'dp'], ['[votre] excuse', 'dp'], ['[leur] chauffage', 'dp'], ['[nos] loisirs', 'dp'],
  ['[vos] instruments', 'dp'], ['[leurs] discours', 'dp'], ['[ma] bougie', 'dp'], ['[ta] casquette', 'dp'],
  ['[tes] tickets', 'dp'], ['[son] échelle', 'dp'], ['[mon] aiguille', 'dp'],
  ['[un] parfum léger', 'ai'], ['[une] épreuve', 'ai'], ['[des] moineaux', 'ai'], ['[un] signal', 'ai'],
  ['[le] verglas', 'ad'], ['[les] impôts', 'ad'], ['[l’]industrie', 'ad'], ['[la] crise', 'ad'],
  ['il parle [au] président', 'ad'], ['elle pense [aux] vacances', 'ad'], ['le bord [du] ruisseau', 'ad'],
  ['un prince [courageux]', 'adj'], ['une ouvrière [sérieuse]', 'adj'], ['un [étrange] bruit', 'adj'],
  ['le [sommet] de sa tête', 'nom'], ['les [rames] du canot', 'nom'], ['ton [costume] de golf', 'nom']
];

/* Phrases : S = sujet, V = verbe conjugué, C = complément déplaçable, '' = le reste. */
const SENTENCES = [
  [['Le président', 'S'], ['prononce', 'V'], ['un discours', ''], ['devant la foule.', 'C']],
  [['Chaque matin,', 'C'], ['le moineau', 'S'], ['picore', 'V'], ['des miettes', ''], ['dans la cour.', 'C']],
  [['L’arbitre', 'S'], ['avertit', 'V'], ['les joueurs', ''], ['pendant le match.', 'C']],
  [['Dans la forêt,', 'C'], ['les chasseurs', 'S'], ['cherchent', 'V'], ['le gibier.', '']],
  [['Ma petite sœur', 'S'], ['efface', 'V'], ['le tableau', ''], ['après la leçon.', 'C']],
  [['Le brouillard', 'S'], ['cache', 'V'], ['le sommet de la montagne', ''], ['ce matin.', 'C']],
  [['Nous', 'S'], ['interrogeons', 'V'], ['le témoin', ''], ['après l’accident.', 'C']],
  [['Les ouvriers', 'S'], ['bâtissent', 'V'], ['une maison', ''], ['près de l’étang.', 'C']],
  [['En hiver,', 'C'], ['le verglas', 'S'], ['recouvre', 'V'], ['les routes.', '']],
  [['Sans hésiter,', 'C'], ['le prince', 'S'], ['enjambe', 'V'], ['le fossé.', '']],
  [['La secrétaire', 'S'], ['corrige', 'V'], ['le règlement', ''], ['dans son bureau.', 'C']],
  [['Tu', 'S'], ['copies', 'V'], ['les mots de la dictée', ''], ['dans ton cahier.', 'C']],
  [['Le hibou', 'S'], ['reste', 'V'], ['immobile', ''], ['toute la nuit.', 'C']],
  [['Demain,', 'C'], ['mes parents', 'S'], ['paieront', 'V'], ['les tickets', ''], ['à la caisse.', 'C']],
  [['Les élèves de CM2', 'S'], ['écoutent', 'V'], ['l’auteur', ''], ['à la bibliothèque.', 'C']],
  [['Louis', 'S'], ['réveille', 'V'], ['son frère', ''], ['à sept heures.', 'C']],
  [['Au sommet du poteau,', 'C'], ['le drapeau national', 'S'], ['flotte.', 'V']],
  [['Le chien du voisin', 'S'], ['ronge', 'V'], ['un os', ''], ['sous la table.', 'C']],
  [['Les bougies', 'S'], ['brillaient', 'V'], ['dans le noir.', 'C']],
  [['Pendant la récréation,', 'C'], ['deux adversaires', 'S'], ['crient', 'V'], ['dans la cour.', 'C']],
  [['Elle', 'S'], ['regrette', 'V'], ['son erreur.', '']],
  [['Ce soir,', 'C'], ['la princesse', 'S'], ['portera', 'V'], ['un parfum léger.', '']],
  [['Le patient', 'S'], ['attend', 'V'], ['le médecin', ''], ['depuis une heure.', 'C']],
  [['Avec son outil,', 'C'], ['l’ouvrier', 'S'], ['arrache', 'V'], ['un clou.', '']],
  [['Mon grand-père', 'S'], ['arrose', 'V'], ['ses fleurs', ''], ['tous les soirs.', 'C']],
  [['À la fin du match,', 'C'], ['l’arbitre', 'S'], ['siffle.', 'V']],
  [['Le prince courageux', 'S'], ['affronte', 'V'], ['un adversaire dangereux.', '']],
  [['Les moineaux', 'S'], ['chantaient', 'V'], ['dans le buisson', 'C'], ['dès le lever du soleil.', 'C']],
  [['Vous', 'S'], ['expliquerez', 'V'], ['la règle', ''], ['après la récréation.', 'C']],
  [['Sur le pont du navire,', 'C'], ['le capitaine', 'S'], ['observe', 'V'], ['cette île sinistre.', '']],
  [['La bougie de ma chambre', 'S'], ['éclaire', 'V'], ['mon livre.', '']],
  [['Depuis ce matin,', 'C'], ['un étrange bruit', 'S'], ['réveille', 'V'], ['les voisins.', '']]
];

/* Groupes nominaux à classer : m/f + s/p. C’est le nom principal qui décide. */
const GROUPS = [
  ['sa tête', 'fs'], ['l’étranger', 'ms'], ['ce type', 'ms'], ['un jean trop large', 'ms'],
  ['une immense table', 'fs'], ['la baguette de la fillette', 'fs'], ['la langue du pays', 'fs'],
  ['le bouton de la porte', 'ms'], ['le sommet de sa tête', 'ms'], ['la bandoulière de toile', 'fs'],
  ['une casquette à visière', 'fs'], ['la crosse de mon pistolet', 'fs'], ['le pont du navire', 'ms'],
  ['le paysage de cette île sinistre', 'ms'], ['ton costume de golf', 'ms'], ['une belle énergie', 'fs'],
  ['un grand pas prudent', 'ms'], ['l’empire', 'ms'], ['mon échelle', 'fs'], ['son émotion', 'fs'],
  ['cet instant', 'ms'], ['l’aiguille', 'fs'], ['le brouillard', 'ms'], ['cette vapeur', 'fs'],
  ['un parfum léger', 'ms'], ['la crise', 'fs'], ['l’industrie', 'fs'], ['l’outil', 'ms'],
  ['votre excuse', 'fs'], ['leur chauffage', 'ms'], ['l’enfance', 'fs'], ['l’espoir', 'ms'],
  ['un gaz dangereux', 'ms'], ['l’œuvre', 'fs'], ['le gibier', 'ms'], ['une épreuve', 'fs'],
  ['des baskets démodées', 'fp'], ['ses biceps', 'mp'], ['mes parents', 'mp'], ['les rames du canot', 'fp'],
  ['des personnages minuscules', 'mp'], ['des petits trous', 'mp'], ['ces hiboux', 'mp'],
  ['les moineaux', 'mp'], ['des bougies', 'fp'], ['nos émotions', 'fp'], ['leurs outils', 'mp'],
  ['des aiguilles', 'fp'], ['les clous', 'mp'], ['vos affiches', 'fp'], ['ces croix', 'fp'],
  ['des poteaux', 'mp'], ['les échelles', 'fp'], ['tes œuvres', 'fp'], ['des miettes', 'fp'],
  ['les impôts', 'mp'], ['ces étangs', 'mp'], ['des princesses', 'fp'], ['les ouvrières sérieuses', 'fp'],
  ['des signaux', 'mp'], ['les drapeaux nationaux', 'mp'], ['ses douleurs', 'fp'],
  ['les boutons de la porte', 'mp'], ['les casquettes du prince', 'fp'], ['les fusils des chasseurs', 'mp'],
  ['les caisses du magasin', 'fp']
];
