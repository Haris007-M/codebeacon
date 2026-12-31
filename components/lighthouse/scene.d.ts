export const INTRO: number;
export type Lighthouse = { render(t: number): void; resize(width: number, height: number, pixelRatio: number, quality?: number, room?: { top: number; bottom: number } | null): void; measure(t: number): number; gl: WebGLRenderingContext | WebGL2RenderingContext; dispose(): void };
export function createLighthouse(canvas: HTMLCanvasElement, options?: { base?: string; font?: string; word?: string }): Promise<Lighthouse>;
