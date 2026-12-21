import { cloneElement } from '@wordpress/element';

/**
 * Renders its children unconditionally. Every feature ships in the free plugin.
 */
const ProGate = ( { children } ) => children ?? null;

export default ProGate;
