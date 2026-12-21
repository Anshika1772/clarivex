declare module "vanta" {
  const Vanta: {
    HALO: (opts: any) => any;
    [key: string]: any;
  };
  export default Vanta;
  export { Vanta };
}

declare module "vanta/src/vanta.rings.js" {
  const Rings: (opts: any) => any;
  export default Rings;
}

declare module "vanta/src/vanta.waves.js" {
  const Waves: (opts: any) => any;
  export default Waves;
}

declare module "vanta/src/vanta.halo.js" {
  const Halo: (opts: any) => any;
  export default Halo;
}
