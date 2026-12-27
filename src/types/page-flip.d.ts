/** Minimal types for page-flip (StPageFlip), which ships without declarations. */
declare module 'page-flip/dist/js/page-flip.module.js' {
  export interface FlipSetting {
    startPage: number;
    size: 'fixed' | 'stretch';
    width: number;
    height: number;
    minWidth: number;
    maxWidth: number;
    minHeight: number;
    maxHeight: number;
    drawShadow: boolean;
    flippingTime: number;
    usePortrait: boolean;
    startZIndex: number;
    autoSize: boolean;
    maxShadowOpacity: number;
    showCover: boolean;
    mobileScrollSupport: boolean;
    clickEventForward: boolean;
    useMouseEvents: boolean;
    swipeDistance: number;
    showPageCorners: boolean;
    disableFlipByClick: boolean;
  }
  export interface WidgetEvent {
    data: number | string | boolean | object;
    object: PageFlip;
  }
  export class PageFlip {
    constructor(element: HTMLElement, settings: Partial<FlipSetting>);
    loadFromHTML(items: NodeListOf<HTMLElement> | HTMLElement[]): void;
    flipNext(corner?: 'top' | 'bottom'): void;
    flipPrev(corner?: 'top' | 'bottom'): void;
    flip(page: number, corner?: 'top' | 'bottom'): void;
    turnToPage(page: number): void;
    getPageCount(): number;
    getCurrentPageIndex(): number;
    getOrientation(): 'portrait' | 'landscape';
    getState(): 'read' | 'user_fold' | 'fold_corner' | 'flipping';
    /** Low-level control, used for the "peek" hint: fold the page towards a point, then let go. */
    getFlipController(): { fold(globalPos: { x: number; y: number }): void; stopMove(): void };
    /** Book area in px, relative to the .stf__block element. */
    getBoundsRect(): { left: number; top: number; width: number; height: number; pageWidth: number };
    on(event: 'init' | 'flip' | 'changeOrientation' | 'changeState' | 'update', cb: (e: WidgetEvent) => void): this;
    update(): void;
    destroy(): void;
  }
}
