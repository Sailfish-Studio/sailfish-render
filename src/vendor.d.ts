/**
 * Type declarations for the org packages consumed through GitHub that do not
 * ship their own declarations yet. They mirror the actual runtime shape.
 */

declare module '@sailfish/nanolog' {
    export interface Logger {
        (childNamespace: string): Logger;
        debug (...args: unknown[]): void;
        log (...args: unknown[]): void;
        info (...args: unknown[]): void;
        warn (...args: unknown[]): void;
        warning (...args: unknown[]): void;
        error (...args: unknown[]): void;
    }

    export interface CreateLog {
        (namespace?: string): Logger;
        /** @deprecated does nothing */
        enable: () => void;
        /** @deprecated does nothing */
        disable: () => void;
    }

    const nanolog: CreateLog;
    export default nanolog;
}
