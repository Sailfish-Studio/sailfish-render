/**
 * A text measurement provider: the wrapper asks it to measure candidate lines.
 */
interface MeasurementProvider {
    /** Called before a batch of measurements; may return a session token. */
    beginMeasurementSession?(): unknown;
    /** Called for each piece of text that must be measured. */
    measureText(text: string): number;
    /** Called after a batch of measurements with the token from the start. */
    endMeasurementSession?(session: unknown): void;
}

/** A chunk of text that should not be broken except as a last resort. */
interface Word {
    text: string;
    required: boolean;
}

// Unicode line-breaking and grapheme cluster segmentation are built into
// modern runtimes (UAX #29 / UAX #14 aware `Intl.Segmenter`), so the old
// `linebreak` and `grapheme-breaker` packages are no longer needed.
const wordSegmenter = new Intl.Segmenter(undefined, {granularity: 'word'});
const graphemeSegmenter = new Intl.Segmenter(undefined, {granularity: 'grapheme'});

const REQUIRED_BREAK = /[\n\r\u2028\u2029]$/;

/**
 * Split text into words at Unicode word boundaries, keeping trailing
 * whitespace and punctuation attached to the preceding word (like `linebreak`
 * did) and marking hard line breaks as required.
 */
const splitWords = (text: string): Word[] => {
    const words: Word[] = [];
    let current = '';

    const push = (raw: string): void => {
        const required = REQUIRED_BREAK.test(raw);
        words.push({text: raw.replace(/\n+$/, ''), required});
    };

    for (const segment of wordSegmenter.segment(text)) {
        if (segment.isWordLike && current !== '') {
            push(current);
            current = segment.segment;
        } else {
            current += segment.segment;
        }
    }
    if (current !== '') {
        push(current);
    }

    return words;
};

/** Split a word that is too wide for any line into grapheme clusters. */
const splitGraphemes = (word: string): string[] => {
    const clusters: string[] = [];
    for (const segment of graphemeSegmenter.segment(word)) {
        clusters.push(segment.segment);
    }
    return clusters;
};

/**
 * Utility to wrap text across several lines, respecting Unicode grapheme
 * clusters and, when possible, Unicode line break opportunities.
 *
 * Reference material:
 * - Unicode Standard Annex #14: http://unicode.org/reports/tr14/
 * - Unicode Standard Annex #29: http://unicode.org/reports/tr29/
 * - "JavaScript has a Unicode problem" by Mathias Bynens:
 *   https://mathiasbynens.be/notes/javascript-unicode
 */
class TextWrapper {
    _measurementProvider: MeasurementProvider;
    _cache: Record<string, string[]>;

    /**
     * @param measurementProvider - a helper object to provide text
     *     measurement services.
     */
    constructor (measurementProvider: MeasurementProvider) {
        this._measurementProvider = measurementProvider;
        this._cache = {};
    }

    /**
     * Wrap the provided text into lines restricted to a maximum width.
     * @param maxWidth - the maximum allowed width of a line.
     * @param text - the text to be wrapped. Will be split on whitespace.
     * @returns an array containing the wrapped lines of text.
     */
    wrapText (maxWidth: number, text: string): string[] {
        // Normalize to canonical composition (see Unicode Standard Annex #15)
        text = text.normalize();

        const cacheKey = `${maxWidth}-${text}`;
        const cached = this._cache[cacheKey];
        if (cached) {
            return cached;
        }

        const measurementSession = this._measurementProvider.beginMeasurementSession?.();

        let currentLine: string | null = null;
        const lines: string[] = [];

        for (const word of splitWords(text)) {
            let proposedLine: string = (currentLine || '').concat(word.text);
            let proposedLineWidth: number = this._measurementProvider.measureText(proposedLine);

            if (proposedLineWidth > maxWidth) {
                // The next word won't fit on this line. Will it fit on a line
                // by itself?
                const wordWidth = this._measurementProvider.measureText(word.text);
                if (wordWidth > maxWidth) {
                    // The next word can't even fit on a line by itself. Consume
                    // it one grapheme cluster at a time.
                    for (const cluster of splitGraphemes(word.text)) {
                        proposedLine = (currentLine || '').concat(cluster);
                        proposedLineWidth = this._measurementProvider.measureText(proposedLine);
                        if ((currentLine === null) || (proposedLineWidth <= maxWidth)) {
                            // first cluster of a new line or the cluster fits
                            currentLine = proposedLine;
                        } else {
                            // no more can fit
                            lines.push(currentLine);
                            currentLine = cluster;
                        }
                    }
                } else {
                    // The next word can fit on the next line. Finish the current
                    // line and move on.
                    if (currentLine !== null) lines.push(currentLine);
                    currentLine = word.text;
                }
            } else {
                // The next word fits on this line. Just keep going.
                currentLine = proposedLine;
            }

            // Did we find a \n or similar?
            if (word.required) {
                if (currentLine !== null) lines.push(currentLine);
                currentLine = null;
            }
        }

        currentLine = currentLine || '';
        if (currentLine.length > 0 || lines.length === 0) {
            lines.push(currentLine);
        }

        this._cache[cacheKey] = lines;
        this._measurementProvider.endMeasurementSession?.(measurementSession);
        return lines;
    }
}

export default TextWrapper;
