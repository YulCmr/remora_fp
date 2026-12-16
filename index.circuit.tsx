import { Fragment } from "react"
import { FilPilote } from "./lib/FilPilote"
import { EspD1Mini, ElecCap47u, Mcp23017, Terminal } from "./lib/parts"

/**
 * Remora FP — contrôleur 11 fils pilotes, ESP32 D1 mini + 2 x MCP23017.
 * Dérivé de Remora v2.0 r1 : sans téléinfo, sans relais ECS, sans Ethernet.
 */

// Affectation des broches MCP par sortie fil pilote.
// FP1..FP7 : identique à Remora v2.0 (config ESPHome inchangée).
// FP8      : broches libérées par le relais (GPA0) et sa LED (GPB7).
// FP9-11   : second MCP23017 (adresse 0x21), même schéma que FP1-3.
const FP_MAP: { mcp: string; a: string; b: string }[] = [
  { mcp: "U31", a: "GPB0", b: "GPA7" }, // FP1
  { mcp: "U31", a: "GPB1", b: "GPA6" }, // FP2
  { mcp: "U31", a: "GPB2", b: "GPA5" }, // FP3
  { mcp: "U31", a: "GPB3", b: "GPA4" }, // FP4
  { mcp: "U31", a: "GPB4", b: "GPA3" }, // FP5
  { mcp: "U31", a: "GPB5", b: "GPA2" }, // FP6
  { mcp: "U31", a: "GPB6", b: "GPA1" }, // FP7
  { mcp: "U31", a: "GPB7", b: "GPA0" }, // FP8
  { mcp: "U32", a: "GPB0", b: "GPA7" }, // FP9
  { mcp: "U32", a: "GPB1", b: "GPA6" }, // FP10
  { mcp: "U32", a: "GPB2", b: "GPA5" }, // FP11
]

// Ordre de routage des commandes MCP (voir <autoroutingphase> plus bas).
const CTRL_ORDER = [4, 5, 6, 7, 8, 3, 9, 10, 11, 2, 1]

// Colonnes PCB : pas de 5 mm, alignées sur les bornes du bornier (comme v2.0).
const COL_X0 = -27.7
const colX = (i: number) => COL_X0 + 5 * i
const TB_Y = -37.5
// Bande d'isolement sous les optos (centre et hauteur, mm)
const ISO_Y = -26
const ISO_H = 5

const U23_UNUSED = [
  "GPA0", "GPA1", "GPA2", "GPA3", "GPA4",
  "GPB3", "GPB4", "GPB5", "GPB6", "GPB7",
]

export default () => (
  <board
    width="66mm"
    height="86mm"
    defaultTraceWidth="0.3mm"
    minTraceWidth="0.2mm"
    // Vias standard fabricant (perçage 0,3 / pastille 0,6) au lieu de 0,2 / 0,3
    pcbStyle={{ viaHoleDiameter: "0.3mm", viaPadDiameter: "0.6mm" }}
    minViaHoleDiameter="0.3mm"
    minViaPadDiameter="0.6mm"
  >
    {/*
      Routage en phases : l'autorouteur refuse plus de ~50 pistes d'un coup.
      0-10  : commandes MCP -> résistance -> LED, une voie par phase, en commençant
              par les voies situées sous les MCP (zone la plus encombrée),
      11-16 : partie secteur des voies, par paires (FP11 seule + PHASE en 16),
      reste (alim, I2C, ESP) : phase par défaut, routée en dernier.
    */}
    {Array.from({ length: 17 }, (_, i) => (
      <autoroutingphase key={i} phaseIndex={i} />
    ))}

    {/*
      Barrière d'isolement 230 V / 5 V : bande interdite au cuivre sur toute la
      largeur et sur les deux faces, entre les pastilles LED (bord à y = -23,45)
      et triac (bord à y = -28,55) des optos. Tout le 230 V reste en dessous,
      toute la basse tension au-dessus : >= 5 mm partout (5,1 mm entre pattes).
    */}
    <keepout shape="rect" pcbX={0} pcbY={ISO_Y} width={66} height={ISO_H} layers={["top", "bottom"]} allowPlacements />

    {/* ---------- Alimentation 5 V ---------- */}
    <Terminal name="J1" pins={2} pinLabels={{ pin1: "GND", pin2: "V5" }} pcbX={2.51} pcbY={37.4} pcbRotation={180} schX={-22} schY={8} />
    <trace from=".J1 > .GND" to="net.GND" />
    <trace from=".J1 > .V5" to="net.V5" thickness="0.5mm" />
    <ElecCap47u name="C2" pcbX={-10.1} pcbY={37.3} pcbRotation={90} schX={-18} schY={8} />
    <trace from=".C2 > .pos" to="net.V5" />
    <trace from=".C2 > .neg" to="net.GND" />

    {/* ---------- ESP32 ---------- */}
    <EspD1Mini name="U30" pcbX={-25.55} pcbY={0.3} pcbRotation={180} schX={-14} schY={2} />
    <trace from=".U30 > .VCC" to="net.V5" thickness="0.5mm" />
    <trace from=".U30 > .V3V3" to="net.V3V3" />
    <trace from=".U30 > .GND1" to="net.GND" />
    <trace from=".U30 > .GND2" to="net.GND" />
    <trace from=".U30 > .GND3" to="net.GND" />
    <trace from=".U30 > .IO4" to="net.I2C_SCL" />
    <trace from=".U30 > .IO32" to="net.I2C_SDA" />

    {/* ---------- Bus I2C (pull-ups entre les deux MCP, hors du passage des voies FP1-FP2) ---------- */}
    <resistor name="R31" resistance="3.3k" footprint="0805" pcbX={6.5} pcbY={-2.5} schX={-8} schY={5} schRotation={90} />
    <resistor name="R32" resistance="3.3k" footprint="0805" pcbX={10} pcbY={-2.5} schX={-7} schY={5} schRotation={90} />
    <trace from=".R31 > .pin1" to="net.I2C_SCL" />
    <trace from=".R31 > .pin2" to="net.V3V3" />
    <trace from=".R32 > .pin1" to="net.I2C_SDA" />
    <trace from=".R32 > .pin2" to="net.V3V3" />

    {/* ---------- Extensions d'E/S ---------- */}
    {/* U31 : adresse 0x20 (A2..A0 = 000) */}
    <Mcp23017 name="U31" pcbX={-6.24} pcbY={-11} pcbRotation={90} schX={2} schY={6} />
    {/* U32 : adresse 0x21 (A0 = 1) */}
    <Mcp23017 name="U32" pcbX={15} pcbY={-11} pcbRotation={90} schX={2} schY={-8} noConnect={U23_UNUSED} />
    {["U31", "U32"].map((u) => (
      <Fragment key={u}>
        <trace from={`.${u} > .VDD`} to="net.V3V3" routingPhaseIndex={0} />
        <trace from={`.${u} > .RESET`} to="net.V3V3" />
        <trace from={`.${u} > .VSS`} to="net.GND" routingPhaseIndex={0} />
        <trace from={`.${u} > .SCK`} to="net.I2C_SCL" />
        <trace from={`.${u} > .SDA`} to="net.I2C_SDA" />
        <trace from={`.${u} > .A1`} to="net.GND" routingPhaseIndex={0} />
        <trace from={`.${u} > .A2`} to="net.GND" routingPhaseIndex={0} />
      </Fragment>
    ))}
    <trace from=".U31 > .A0" to="net.GND" routingPhaseIndex={0} />
    <trace from=".U32 > .A0" to="net.V3V3" />
    <capacitor name="C1" capacitance="100nF" footprint="0805" pcbX={-0.7} pcbY={-3.4} schX={-2} schY={9} schRotation={90} />
    <capacitor name="C3" capacitance="100nF" footprint="0805" pcbX={20.5} pcbY={-3.4} schX={-2} schY={-5} schRotation={90} />
    <trace from=".C1 > .pin1" to="net.V3V3" />
    <trace from=".C1 > .pin2" to="net.GND" />
    <trace from=".C3 > .pin1" to="net.V3V3" />
    <trace from=".C3 > .pin2" to="net.GND" />

    {/* ---------- 11 sorties fil pilote ---------- */}
    {FP_MAP.map((m, i) => (
      <FilPilote
        key={i}
        n={i + 1}
        ctrlA={`.${m.mcp} > .${m.a}`}
        ctrlB={`.${m.mcp} > .${m.b}`}
        x={colX(i)}
        phase={11 + Math.floor(i / 2)}
        ctrlPhase={CTRL_ORDER.indexOf(i + 1)}
        schX={14 + (i % 2) * 12}
        schY={12 - Math.floor(i / 2) * 6}
      />
    ))}

    {/* Bornier de sortie : FP1..FP11 puis PHASE, chaque borne alignée sur sa colonne */}
    <Terminal
      name="J3"
      pins={12}
      pinLabels={Object.fromEntries([
        ...FP_MAP.map((_, i) => [`pin${i + 1}`, `FP${i + 1}`]),
        ["pin12", "PHASE"],
      ])}
      pcbX={colX(0)}
      pcbY={TB_Y}
      schX={40}
      schY={0}
    />
    {FP_MAP.map((_, i) => (
      <trace
        key={i}
        from={`.J3 > .FP${i + 1}`}
        to={`net.FP${i + 1}`}
        thickness="0.8mm"
        routingPhaseIndex={11 + Math.floor(i / 2)}
      />
    ))}
    <trace from=".J3 > .PHASE" to="net.PHASE" thickness="0.8mm" routingPhaseIndex={16} />
  </board>
)
