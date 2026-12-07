declare module "upng-js" {
  interface UPNGImage {
    width: number;
    height: number;
  }

  interface UPNGModule {
    decode(buffer: ArrayBuffer | Uint8Array): UPNGImage;
    toRGBA8(image: UPNGImage): ArrayBuffer[];
    encode(
      buffers: ArrayBuffer[],
      width: number,
      height: number,
      colors: number,
      delays?: number[],
    ): ArrayBuffer;
  }

  const UPNG: UPNGModule;
  export default UPNG;
}
