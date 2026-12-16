import espFp from "../footprints/ESP32-D1-MINI.kicad_mod"
import mfsop6Fp from "../footprints/MFSOP6-4_4.4x3.6mm_P1.27mm.kicad_mod"
import soic28wFp from "../footprints/SOIC-28W_7.5x17.9mm_P1.27mm.kicad_mod"
import tb2Fp from "../footprints/TerminalBlock_Phoenix_PT-1,5-2-5.0-H_1x02_P5.00mm_Horizontal.kicad_mod"
import tb12Fp from "../footprints/TerminalBlock_Phoenix_PT-1,5-12-5.0-H_1x12_P5.00mm_Horizontal.kicad_mod"
import celecFp from "../footprints/C_Elec_6.3x5.4.kicad_mod"
// Modèles 3D STEP (bibliothèque KiCad packages3D ; ESP32 : dossier 3d/ de Remora v2.0)
import espStep from "../models/ESP32-D1-MINI.step"
import tb2Step from "../models/TerminalBlock_Phoenix_PT-1,5-2-5.0-H_1x02_P5.00mm_Horizontal.step"
import tb12Step from "../models/TerminalBlock_Phoenix_PT-1,5-12-5.0-H_1x12_P5.00mm_Horizontal.step"
import celecStep from "../models/C_Elec_6.3x5.4.step"

/** Modèle STEP positionné par son origine (= origine de l'empreinte KiCad). */
const step = (url: string, extra: Record<string, unknown> = {}) => ({
  stepUrl: url,
  modelOriginPosition: { x: 0, y: 0, z: 0 },
  ...extra,
})

type Place = {
  name: string
  pcbX?: number
  pcbY?: number
  pcbRotation?: number
  layer?: "top" | "bottom"
  schX?: number
  schY?: number
  schRotation?: number
  connections?: Record<string, string>
}

/** Wemos ESP32 D1 Mini (module enfiché, 2 x 2 rangées de 10 broches). */
export const EspD1Mini = (p: Place) => (
  <chip
    {...p}
    footprint={espFp}
    cadModel={step(espStep, { rotationOffset: { x: 0, y: 0, z: -90 }, positionOffset: { x: 14.2, y: 12, z: 0 } })}
    manufacturerPartNumber="ESP32-D1-MINI"
    pinLabels={{
      pin1: "GND1", pin2: "IO27", pin3: "IO25", pin4: "IO32", pin5: "IO12",
      pin6: "IO4", pin7: "IO0", pin8: "IO2", pin9: "SD1", pin10: "CLK",
      pin11: "TXD0", pin12: "RXD0", pin13: "IO22", pin14: "IO21", pin15: "IO17",
      pin16: "IO16", pin17: "GND2", pin18: "VCC", pin19: "IO15", pin20: "SD0",
      pin21: "EN", pin22: "SVP", pin23: "IO26", pin24: "IO18", pin25: "IO19",
      pin26: "IO23", pin27: "IO5", pin28: "V3V3", pin29: "IO13", pin30: "SD3",
      pin31: "GND3", pin32: "NC1", pin33: "SVN", pin34: "IO35", pin35: "IO33",
      pin36: "IO34", pin37: "IO14", pin38: "NC2", pin39: "SD2", pin40: "CMD",
    }}
    schPinArrangement={{
      leftSide: { direction: "top-to-bottom", pins: ["VCC", "V3V3", "GND1", "GND2", "GND3"] },
      rightSide: { direction: "top-to-bottom", pins: ["IO4", "IO32"] },
    }}
    noConnect={[
      "IO27", "IO25", "IO12", "IO0", "IO2", "SD1", "CLK", "TXD0", "RXD0", "IO22", "IO21",
      "IO17", "IO16", "IO15", "SD0", "EN", "SVP", "IO26", "IO18", "IO19", "IO23", "IO5", "IO13",
      "SD3", "NC1", "SVN", "IO35", "IO33", "IO34", "IO14", "NC2", "SD2", "CMD",
    ]}
  />
)

/** MCP23017 : extension 16 E/S I2C, boîtier SOIC-28 large. */
export const Mcp23017 = (p: Place & { noConnect?: string[] }) => (
  <chip
    {...p}
    footprint={soic28wFp}
    cadModel="soic28_w10.5mm_p1.27mm"
    manufacturerPartNumber="MCP23017-E/SO"
    pinLabels={{
      pin1: "GPB0", pin2: "GPB1", pin3: "GPB2", pin4: "GPB3", pin5: "GPB4",
      pin6: "GPB5", pin7: "GPB6", pin8: "GPB7", pin9: "VDD", pin10: "VSS",
      pin11: "NC1", pin12: "SCK", pin13: "SDA", pin14: "NC2", pin15: "A0",
      pin16: "A1", pin17: "A2", pin18: "RESET", pin19: "INTB", pin20: "INTA",
      pin21: "GPA0", pin22: "GPA1", pin23: "GPA2", pin24: "GPA3", pin25: "GPA4",
      pin26: "GPA5", pin27: "GPA6", pin28: "GPA7",
    }}
    schPinArrangement={{
      leftSide: {
        direction: "top-to-bottom",
        pins: ["VDD", "RESET", "SCK", "SDA", "A0", "A1", "A2", "INTA", "INTB", "VSS"],
      },
      rightSide: {
        direction: "top-to-bottom",
        pins: [
          "GPA0", "GPA1", "GPA2", "GPA3", "GPA4", "GPA5", "GPA6", "GPA7",
          "GPB0", "GPB1", "GPB2", "GPB3", "GPB4", "GPB5", "GPB6", "GPB7",
        ],
      },
    }}
    noConnect={["NC1", "NC2", "INTA", "INTB", ...(p.noConnect ?? [])]}
  />
)

/** Toshiba TLP267J : photo-triac (LED 1-3, triac 4-6), boîtier MFSOP6 4 broches. */
export const Tlp267j = (p: Place) => (
  <chip
    {...p}
    footprint={mfsop6Fp}
    cadModel="soic4_p2.54mm_w7mm"
    manufacturerPartNumber="TLP267J"
    pinLabels={{ pin1: "LED_A", pin3: "LED_K", pin4: "T1", pin6: "T2" }}
    schPinArrangement={{
      leftSide: { direction: "top-to-bottom", pins: ["LED_A", "LED_K"] },
      rightSide: { direction: "top-to-bottom", pins: ["T2", "T1"] },
    }}
  />
)

/** 1N4007 en SOD-123FL, pastilles agrandies pour soudure au fer (empreinte remora_lib). */
export const Diode1N4007 = (p: Place) => (
  <diode
    {...p}
    manufacturerPartNumber="1N4007W"
    cadModel="sod123fl"
    footprint={
      <footprint>
        <smtpad portHints={["cathode"]} pcbX={-1.6} pcbY={0} width={1.2} height={1.2} shape="rect" />
        <smtpad portHints={["anode"]} pcbX={1.6} pcbY={0} width={1.2} height={1.2} shape="rect" />
        <silkscreenpath route={[{ x: -2.6, y: -0.9 }, { x: -2.6, y: 0.9 }]} strokeWidth={0.15} />
      </footprint>
    }
  />
)

/**
 * Bornier à vis Phoenix PT 1,5 au pas de 5 mm.
 * L'empreinte 12 points accepte un bloc PT 1,5/12 ou des blocs 2/3 points emboîtés
 * (ex. 6 x PT 1,5/2 ou 4 x PT 1,5/3).
 */
export const Terminal = (p: Place & { pins: 2 | 12; pinLabels: Record<string, string> }) => (
  <chip
    {...p}
    footprint={p.pins === 2 ? tb2Fp : tb12Fp}
    cadModel={step(p.pins === 2 ? tb2Step : tb12Step)}
    manufacturerPartNumber={p.pins === 2 ? "PT 1,5/2-5,0-H" : "PT 1,5/12-5,0-H"}
    pinLabels={p.pinLabels}
  />
)

export const ElecCap47u = (p: Place) => (
  <capacitor {...p} capacitance="47uF" polarized maxVoltageRating="16V" footprint={celecFp} cadModel={step(celecStep)} />
)
