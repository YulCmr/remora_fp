import { Diode1N4007, Tlp267j } from "./parts"

/**
 * Une sortie fil pilote = deux demi-alternances commandées indépendamment.
 *
 *  - Voie A : triac (opto Uk) entre PHASE et la cathode de Dk ; Dk laisse passer
 *    l'alternance négative vers la sortie FPn.
 *  - Voie B : idem avec Dk+1 monté dans l'autre sens -> alternance positive.
 *
 * Commande : LED de l'opto alimentée en 5 V, cathode tirée à la masse par la
 * sortie du MCP23017 à travers 680 R (logique inversée : 0 = LED allumée).
 *
 *   A off / B on  -> arrêt        (alternance positive seule)
 *   A on  / B off -> hors-gel     (alternance négative seule)
 *   A on  / B on  -> éco          (pleine onde)
 *   A off / B off -> confort      (pas de signal)
 */
export const FilPilote = (props: {
  n: number
  /** Sélecteur de la broche MCP qui commande la voie A, ex. ".U31 > .GPB0" */
  ctrlA: string
  ctrlB: string
  /** Position X de la colonne sur le PCB (alignée sur la borne du bornier) */
  x: number
  schX: number
  schY: number
  /** Phase de routage des pistes locales de la voie */
  phase: number
  /** Phase de routage des liaisons vers le MCP */
  ctrlPhase: number
}) => {
  const { n, ctrlA, ctrlB, x, schX, schY, phase, ctrlPhase } = props
  const a = 2 * n - 1
  const b = 2 * n
  const out = `net.FP${n}`
  const MAINS = "0.8mm"
  return (
    // Pas de <group> : au-delà de 7 groupes, la mise en page automatique de
    // tscircuit ne termine plus (constaté avec tscircuit 0.0.3366).
    <>
      {/* --- Voie A (face composants) --- */}
      <Tlp267j name={`U${a}`} pcbX={x} pcbY={-26} pcbRotation={-90} schX={schX} schY={schY} />
      <resistor
        name={`R${a}`}
        resistance="680"
        footprint="0805"
        pcbX={x}
        pcbY={-20.2}
        schX={schX - 3}
        schY={schY + 0.6}
      />
      <Diode1N4007 name={`D${a}`} pcbX={x} pcbY={-31.6} schX={schX + 3} schY={schY + 0.6} />

      {/* --- Voie B (face soudure, même empreinte au même endroit) --- */}
      <Tlp267j name={`U${b}`} pcbX={x} pcbY={-26} pcbRotation={90} layer="bottom" schX={schX} schY={schY - 2.6} />
      <resistor
        name={`R${b}`}
        resistance="680"
        footprint="0805"
        pcbX={x}
        pcbY={-20.2}
        layer="bottom"
        schX={schX - 3}
        schY={schY - 2}
      />
      <Diode1N4007
        name={`D${b}`}
        pcbX={x}
        pcbY={-31.6}
        pcbRotation={180}
        layer="bottom"
        schX={schX + 3}
        schY={schY - 2}
      />

      {/* Commande basse tension */}
      <trace from={`.U${a} > .LED_A`} to="net.V5" />
      <trace from={`.U${b} > .LED_A`} to="net.V5" />
      <trace from={`.U${a} > .LED_K`} to={`.R${a} > .pin1`} routingPhaseIndex={ctrlPhase} />
      <trace from={`.U${b} > .LED_K`} to={`.R${b} > .pin1`} routingPhaseIndex={ctrlPhase} />
      {/* Liaison vers le MCP par label de net (évite les longs fils dans le schéma) */}
      <trace from={`.R${a} > .pin2`} to={`net.FP${n}A`} routingPhaseIndex={ctrlPhase} />
      <trace from={`.R${b} > .pin2`} to={`net.FP${n}B`} routingPhaseIndex={ctrlPhase} />
      <trace from={ctrlA} to={`net.FP${n}A`} routingPhaseIndex={ctrlPhase} />
      <trace from={ctrlB} to={`net.FP${n}B`} routingPhaseIndex={ctrlPhase} />

      {/* Partie secteur 230 V : pistes larges */}
      <trace from={`.U${a} > .T2`} to="net.PHASE" thickness={MAINS} routingPhaseIndex={phase} />
      <trace from={`.U${b} > .T2`} to="net.PHASE" thickness={MAINS} routingPhaseIndex={phase} />
      <trace from={`.U${a} > .T1`} to={`.D${a} > .cathode`} thickness={MAINS} routingPhaseIndex={phase} />
      <trace from={`.D${a} > .anode`} to={out} thickness={MAINS} routingPhaseIndex={phase} />
      <trace from={`.U${b} > .T1`} to={`.D${b} > .anode`} thickness={MAINS} routingPhaseIndex={phase} />
      <trace from={`.D${b} > .cathode`} to={out} thickness={MAINS} routingPhaseIndex={phase} />
    </>
  )
}
