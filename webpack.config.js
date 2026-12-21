const path = require( 'path' );
const defaultConfig = require( '@wordpress/scripts/config/webpack.config' );

const externals = Array.isArray( defaultConfig.externals )
	? { ...Object.assign( {}, ...defaultConfig.externals ), jquery: 'jQuery' }
	: { ...( defaultConfig.externals || {} ), jquery: 'jQuery' };

const config = {
	...defaultConfig,
	externals,
	resolve: {
		...defaultConfig.resolve,
		alias: {
			...( defaultConfig.resolve?.alias || {} ),
			'@': path.resolve( __dirname, 'src' ),
		},
	},
	entry: {
		dashboard: path.resolve( __dirname, 'src/admin/dashboard/index.js' ),
		blocks: path.resolve( __dirname, 'src/admin/blocks/blocks.js' ),
		divi: path.resolve( __dirname, 'src/admin/integrations/divi/index.js' ),
		'beaver-builder': path.resolve( __dirname, 'src/admin/integrations/beaver-builder/index.js' ),
		learndash: path.resolve( __dirname, 'src/admin/integrations/learndash/index.js' ),
		toolbar: path.resolve( __dirname, 'src/admin/toolbar/index.js' ),
		'ababil-player-pro-popup': path.resolve( __dirname, 'src/admin/blocks/scripts/popup.js' ),
	},
};

module.exports = config;
