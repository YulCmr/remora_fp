declare module "*.kicad_mod" {
  const footprint: any
  export default footprint
}
declare module "*.step" {
  const url: string
  export default url
}
