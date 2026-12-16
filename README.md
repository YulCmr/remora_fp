Remora FP
=========

Contrôleur 11 fils pilotes, ESP32 D1 mini + 2 × MCP23017, piloté par ESPHome.

Dérivé de [Remora v2.0 r1](https://github.com/alexthomazo/remora), porté de KiCad vers
[tscircuit](https://tscircuit.com) : la carte est décrite en code (`index.circuit.tsx`).

Aperçu
------

| Vue 3D (avant droit) | Vue 3D (avant gauche) |
|---|---|
| ![Vue 3D avant droit](docs/3d/vue-top-right-corner.png) | ![Vue 3D avant gauche](docs/3d/vue-top-left-corner.png) |

| Vue 3D de dessus | Circuit imprimé (routage, 2 faces) |
|---|---|
| ![Vue 3D de dessus](docs/3d/vue-top-down-ortho.png) | ![Circuit imprimé](docs/pcb.png) |

Sur le routage, la bande hachurée sous les optos est la zone d'isolement 230 V / 5 V.
Le modèle 3D complet (faces dessus et dessous) est dans [`docs/3d/remora_fp.glb`](docs/3d/remora_fp.glb).
Schéma : [`docs/schematique.svg`](docs/schematique.svg).

Changements par rapport à Remora v2.0
-------------------------------------

* Suppression
  - Téléinfo (LTV-814, BSS138, potentiomètre, LED, bornier J9)
  - Relais ECS (G5Q-1, MMBT2222, snubber RC, LED relais, bornier J1)
  - Ethernet (LAN8720A, RJ45, oscillateur 50 MHz et passifs)
  - Connecteur écran OLED
  - Bouton SW1 (GPIO16)
* Ajout
  - 4 sorties fil pilote : FP8, FP9, FP10, FP11 (11 au total)
  - Second MCP23017 (U32, adresse 0x21) pour FP9, FP10 et FP11
* Modification
  - Bornier de sortie : une empreinte 12 points au pas de 5 mm (FP1..FP11 + PHASE).
    Accepte un bornier PT 1,5/12 ou des blocs 2/3 points emboîtés (6 × PT 1,5/2 ou 4 × PT 1,5/3).
  - Pull-ups I2C R31/R32 déplacées entre les deux MCP.

Format (66 × 86 mm), position de l'ESP, du MCP U31, du bornier d'alimentation
et géométrie des voies FP1..FP7 identiques à la v2.0.

Nomenclature (BOM)
------------------

| Repère | Qté | Composant | Référence | Mouser | LCSC / autre | P.U. (v2.0) |
|---|---:|---|---|---|---|---:|
| U30 | 1 | Module ESP32 | Wemos ESP32 D1 mini | — | [AliExpress](https://fr.aliexpress.com/item/1005005972627549.html) | 5,0000 € |
| U31, U32 | 2 | Extension d'E/S I2C | Microchip MCP23017-E/SO | [MCP23017-E/SO](https://www.mouser.fr/ProductDetail/Microchip-Technology/MCP23017-E-SO?qs=usxtMOJb1Rz8hft7vV7YMQ%3D%3D) | [C47023](https://www.lcsc.com/product-detail/I-O-Expanders_Microchip-Tech-MCP23017-E-SO_C47023.html) | 1,4386 € |
| U1 – U22 | 22 | Opto-triac (2 par voie) | Toshiba TLP267J | [TLP267JE](https://www.mouser.fr/ProductDetail/Toshiba/TLP267JE?qs=vPP9GyyTAo3MM33pScxJbA%3D%3D) | [C393892](https://www.lcsc.com/product-detail/Optocouplers-Thyristor-Signal-Output_TOSHIBA-TLP267J-TPL-E-T_C393892.html) | 0,5218 € |
| D1 – D22 | 22 | Diode 1 A 1000 V (2 par voie) | 1N4007, SOD-123FL | [onsemi NRVS1MFL](https://www.mouser.fr/ProductDetail/onsemi/NRVS1MFL?qs=%252B6g0mu59x7LVREuEHuiGKw%3D%3D) | [C727082](https://www.lcsc.com/product-detail/Diodes-General-Purpose_TWGMC-1N4007_C727082.html) | 0,0051 € |
| R1 – R22 | 22 | Résistance LED opto (2 par voie) | 680 Ω 0805, YAGEO RC0805FR-07680RL | — | [C114549](https://www.lcsc.com/product-detail/Chip-Resistor-Surface-Mount_YAGEO-RC0805FR-07680RL_C114549.html) | 0,0019 € |
| R31, R32 | 2 | Pull-up I2C | 3,3 kΩ 0805, YAGEO RC0805FR-073K3L | — | [C114531](https://www.lcsc.com/product-detail/Chip-Resistor-Surface-Mount_YAGEO-RC0805FR-073K3L_C114531.html) | 0,0024 € |
| C1, C3 | 2 | Découplage MCP23017 | 100 nF 0805 X7R, YAGEO CC0805KRX7R9BB104 | [CC0805KRX7R9BB104](https://www.mouser.fr/ProductDetail/YAGEO/CC0805KRX7R9BB104?qs=vTakOoo5QyLx0lXWgVtRhQ%3D%3D) | [C49678](https://www.lcsc.com/product-detail/Multilayer-Ceramic-Capacitors-MLCC-SMD-SMT_YAGEO-CC0805KRX7R9BB104_C49678.html) | 0,0043 € |
| C2 | 1 | Réservoir alimentation 5 V | 47 µF 35 V électrolytique CMS 6,3 × 5,4 mm | [KEMET EDK476M035A9GAA](https://www.mouser.fr/ProductDetail/KEMET/EDK476M035A9GAA?qs=Z46kSA%2FmtFgpOMpd%252BYN4FQ%3D%3D) | [C131122](https://www.lcsc.com/product-detail/Aluminum-Electrolytic-Capacitors-SMD_ROQANG-RVE1V470M0605_C131122.html) | 0,0326 € |
| J1, J3 | 7 | Borniers à vis 2 points, pas de 5 mm, emboîtables : 1 pour J1 (alim.), 6 pour J3 (FP1..FP11 + PHASE) | MAX MX127-5.0-02P | — | [C5188440](https://www.lcsc.com/product-detail/Screw-terminal_MAX-MX127-5-0-02P-GN01-Cu-Y-A_C5188440.html) | 0,0838 € |

76 composants (dont 7 blocs de bornier), environ **20,14 €** hors circuit imprimé, aux prix
unitaires relevés pour la v2.0 (`docs/bom.ods` du dépôt Remora), à actualiser.

Les références sont celles de la BOM Remora v2.0. Une seule différence : la v2.0 indique 4,7 kΩ
pour les pull-ups I2C alors que son schéma utilise 3,3 kΩ. On garde 3,3 kΩ, comme le schéma
(référence prise sur une autre résistance 3,3 kΩ de la même BOM).

Affectation des broches
-----------------------

| Sortie | MCP | Voie A (alternance −) | Voie B (alternance +) |
|--------|-----|-----------------------|-----------------------|
| FP1  | U31 (0x20) | GPB0 (8)  | GPA7 (7) |
| FP2  | U31 | GPB1 (9)  | GPA6 (6) |
| FP3  | U31 | GPB2 (10) | GPA5 (5) |
| FP4  | U31 | GPB3 (11) | GPA4 (4) |
| FP5  | U31 | GPB4 (12) | GPA3 (3) |
| FP6  | U31 | GPB5 (13) | GPA2 (2) |
| FP7  | U31 | GPB6 (14) | GPA1 (1) |
| FP8  | U31 | GPB7 (15) | GPA0 (0) |
| FP9  | U32 (0x21) | GPB0 (8) | GPA7 (7) |
| FP10 | U32 | GPB1 (9) | GPA6 (6) |
| FP11 | U32 | GPB2 (10) | GPA5 (5) |

FP1..FP7 gardent le câblage v2.0. FP8 reprend les broches de l'ancien relais (GPA0)
et de sa LED (GPB7). Sur U32, GPA0-4 et GPB3-7 sont libres.
Les composants centraux sont renumérotés (ESP U30, MCP U31/U32, pull-ups R31/R32) car
la voie FP11 utilise U21/U22, R21/R22 et D21/D22.

ESP32 : I2C SDA = GPIO32, SCL = GPIO4. Bouton SW1 supprimé (GPIO16 libre).

Arborescence
------------

```
index.circuit.tsx    carte complète (placement, connexions, phases de routage)
lib/FilPilote.tsx    une sortie fil pilote (2 optos, 2 résistances, 2 diodes)
lib/parts.tsx        composants (ESP32, MCP23017, TLP267J, 1N4007, borniers…)
footprints/          empreintes KiCad (.kicad_mod) importées, modèles 3D retirés
models/              modèles 3D STEP (bibliothèque KiCad packages3D, CC-BY-SA 4.0 ; ESP32 issu de Remora v2.0)
esphome/             configuration ESPHome (11 fils pilotes, 2 MCP)
tools/               vérifications : netlist attendue, isolement secteur / basse tension
docs/                exports : netlist, PCB, schéma, projet KiCad, Gerbers
```

Utilisation
-----------

```sh
npm install
npm run build     # génère + route la carte (~60 s), sortie dans dist/
npm run export    # met à jour docs/ (netlist, images, KiCad, Gerbers)
npm run check     # vérifie la netlist et l'isolement 230 V (échec si < 5 mm)
npm run 3d        # vues 3D (docs/3d/*.png) et modèle 3D docs/3d/remora_fp.glb
npm run dev       # aperçu interactif dans le navigateur
```

ESPHome : copier `esphome/secrets.yaml.example` en `esphome/secrets.yaml`, le remplir, puis
`esphome run esphome/esphome.yaml`.

Points techniques
-----------------

* **Pas de `<group>` par voie** : au-delà de 7 groupes, la mise en page automatique de
  tscircuit (0.0.3366) ne termine plus. Les voies sont des fragments.
* **Routage en phases** (`<autoroutingphase>`) : l'autorouteur refuse plus de ~50 pistes
  d'un coup. Ordre : commandes MCP des voies situées sous les MCP d'abord, puis partie
  secteur par paires de voies, puis alimentations / I2C. Chaque phase prend ~2,5 s.
* **Faces** : voie A (optos impairs) sur le dessus, voie B (optos pairs) sur la face
  soudure, au même emplacement, comme en v2.0. Positions vérifiées pastille par pastille.

À vérifier avant fabrication
----------------------------

* **Isolement 230 V** : >= 5,1 mm partout entre cuivre secteur et basse tension
  (v2.0 : 3,45 mm), garanti par une bande interdite au cuivre de 5 mm sous les optos,
  sur toute la largeur et les deux faces (`<keepout>`, exportée dans KiCad comme zone
  de règle). La limite est désormais l'écart entre pattes du TLP267J (5,1 mm) :
  - conforme à l'isolation renforcée en ligne de fuite (5 mm, pollution 2) et en
    distance dans l'air en catégorie II (3 mm), sans marge sur la ligne de fuite ;
  - insuffisant en catégorie III (tableau électrique, 5,5 mm dans l'air) : il
    faudrait des optos à pattes larges (~8 mm) ;
  - une fente fraisée (>= 1 mm) dans la bande donnerait de la marge en ligne de fuite.
  Toute retouche du routage dans KiCad doit respecter la zone de règle.
* **LED des optos** : anode au 5 V, cathode tirée par un MCP alimenté en 3,3 V
  (hérité de v2.0). À l'état haut, la broche MCP voit ~5 V − Vf : vérifier les limites
  du MCP23017 et le courant résiduel dans la LED par rapport à l'IFT du TLP267J.
* Relecture du routage dans KiCad (`docs/remora_fp_kicad.zip`) et DRC du fabricant.
* Le boîtier v2.0 n'a pas de découpe pour les 4 bornes supplémentaires.
