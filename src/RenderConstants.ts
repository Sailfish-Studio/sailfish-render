/** @module RenderConstants */

/**
 * Various constants meant for use throughout the renderer.
 */
const RenderConstants = {
    /**
     * The ID value to use for "no item" or when an object has been disposed.
     */
    ID_NONE: -1,

    Events: {
        /** Event emitted when the high quality render option changes. */
        UseHighQualityRenderChanged: 'UseHighQualityRenderChanged',

        /** Event emitted when the private skin access option changes. */
        AllowPrivateSkinAccessChanged: 'AllowPrivateSkinAccessChanged',

        /** NativeSizeChanged event. */
        NativeSizeChanged: 'NativeSizeChanged',

        /** Event emitted when the WebGL context is lost. */
        ContextLost: 'ContextLost'
    }
};

export {RenderConstants};
export default RenderConstants;
