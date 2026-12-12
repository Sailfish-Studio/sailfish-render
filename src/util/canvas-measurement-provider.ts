/** A measurement provider backed by a canvas 2D context. */
class CanvasMeasurementProvider {
    _ctx: CanvasRenderingContext2D;
    _cache: Record<string, number>;

    /**
     * @param ctx - provides a canvas rendering context with 'font' set to the
     *     text style of the text to be wrapped.
     */
    constructor (ctx: CanvasRenderingContext2D) {
        this._ctx = ctx;
        this._cache = {};
    }

    /** Called by the TextWrapper before a batch of measurements. */
    beginMeasurementSession (): void {}

    /** Called by the TextWrapper after a batch of measurements. */
    endMeasurementSession (): void {}

    /**
     * Measure a whole string as one unit.
     * @param text - the text to measure.
     * @returns the length of the string.
     */
    measureText (text: string): number {
        if (!this._cache[text]) {
            this._cache[text] = this._ctx.measureText(text).width;
        }
        return this._cache[text]!;
    }

    /** Resets the internal cache. Call after the canvas's font changes. */
    clearCache (): void {
        this._cache = {};
    }
}

export default CanvasMeasurementProvider;
