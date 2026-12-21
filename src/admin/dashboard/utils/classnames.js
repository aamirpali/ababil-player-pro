/**
 * Joins truthy class name fragments into one string.
 *
 * Accepts strings, numbers, nested arrays and objects whose truthy keys are
 * included.
 */

const classnames = ( ...fragments ) => {
	const out = [];

	const add = ( fragment ) => {
		if ( ! fragment ) {
			return;
		}
		if ( typeof fragment === 'string' || typeof fragment === 'number' ) {
			out.push( String( fragment ) );
			return;
		}
		if ( Array.isArray( fragment ) ) {
			fragment.forEach( add );
			return;
		}
		if ( typeof fragment === 'object' ) {
			for ( const [ key, value ] of Object.entries( fragment ) ) {
				if ( value ) {
					out.push( key );
				}
			}
		}
	};

	fragments.forEach( add );

	return out.join( ' ' );
};

export default classnames;
