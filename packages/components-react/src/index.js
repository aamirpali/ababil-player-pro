/**
 * Minimal React wrappers for the Ababil Player custom elements.
 *
 * Props are assigned to the element as DOM properties (so objects and arrays
 * survive), `onEvent` props become event listeners, and className/style/id/
 * children are passed through to React.
 */
import { createElement, forwardRef, useLayoutEffect, useRef } from 'react';

const mergeRefs = ( ...refs ) => ( node ) => {
	refs.forEach( ( ref ) => {
		if ( ! ref ) {
			return;
		}
		if ( typeof ref === 'function' ) {
			ref( node );
		} else {
			ref.current = node;
		}
	} );
};

const createComponent = ( tagName ) => {
	const Component = forwardRef( ( props, forwardedRef ) => {
		const elementRef = useRef( null );
		const { children, className, style, id, ...rest } = props;

		useLayoutEffect( () => {
			const element = elementRef.current;
			if ( ! element ) {
				return undefined;
			}

			const cleanups = [];
			Object.entries( rest ).forEach( ( [ key, value ] ) => {
				if ( key.startsWith( 'on' ) && typeof value === 'function' ) {
					const eventName = key.slice( 2 ).toLowerCase();
					element.addEventListener( eventName, value );
					cleanups.push( () => element.removeEventListener( eventName, value ) );
					return;
				}
				try {
					element[ key ] = value;
				} catch ( error ) {
					// Ignore read-only properties.
				}
			} );

			return () => cleanups.forEach( ( cleanup ) => cleanup() );
		}, [ rest ] );

		return createElement(
			tagName,
			{
				ref: mergeRefs( elementRef, forwardedRef ),
				className,
				style,
				id,
			},
			children
		);
	} );

	Component.displayName = tagName;
	return Component;
};

export const AbabilActionBar = createComponent( 'ababil-action-bar' );
export const AbabilActionBarController = createComponent( 'ababil-action-bar-controller' );
export const AbabilActionBarUi = createComponent( 'ababil-action-bar-ui' );
export const AbabilAudio = createComponent( 'ababil-audio' );
export const AbabilBunny = createComponent( 'ababil-bunny' );
export const AbabilBusinessSkin = createComponent( 'ababil-business-skin' );
export const AbabilCtaOverlay = createComponent( 'ababil-cta-overlay' );
export const AbabilCtaOverlayController = createComponent( 'ababil-cta-overlay-controller' );
export const AbabilCtaOverlayUi = createComponent( 'ababil-cta-overlay-ui' );
export const AbabilDynamicOverlayUi = createComponent( 'ababil-dynamic-overlay-ui' );
export const AbabilDynamicOverlays = createComponent( 'ababil-dynamic-overlays' );
export const AbabilEmailOverlay = createComponent( 'ababil-email-overlay' );
export const AbabilEmailOverlayController = createComponent( 'ababil-email-overlay-controller' );
export const AbabilEmailOverlayUi = createComponent( 'ababil-email-overlay-ui' );
export const AbabilFloatingPillSkin = createComponent( 'ababil-floating-pill-skin' );
export const AbabilModernSkin = createComponent( 'ababil-modern-skin' );
export const AbabilMutedOverlay = createComponent( 'ababil-muted-overlay' );
export const AbabilPlayerPro = createComponent( 'ababil-player-pro' );
export const AbabilPlayerProButton = createComponent( 'ababil-player-pro-button' );
export const AbabilPlayerProSkeleton = createComponent( 'ababil-player-pro-skeleton' );
export const AbabilPlayerProSpinner = createComponent( 'ababil-player-pro-spinner' );
export const AbabilPlaylist = createComponent( 'ababil-playlist' );
export const AbabilPlaylistItem = createComponent( 'ababil-playlist-item' );
export const AbabilPlaylistOverlay = createComponent( 'ababil-playlist-overlay' );
export const AbabilPlaylistUi = createComponent( 'ababil-playlist-ui' );
export const AbabilSearchBar = createComponent( 'ababil-search-bar' );
export const AbabilSearchBarUi = createComponent( 'ababil-search-bar-ui' );
export const AbabilStackedSkin = createComponent( 'ababil-stacked-skin' );
export const AbabilTimestamp = createComponent( 'ababil-timestamp' );
export const AbabilVideo = createComponent( 'ababil-video' );
export const AbabilVideoCurtainUi = createComponent( 'ababil-video-curtain-ui' );
export const AbabilVimeo = createComponent( 'ababil-vimeo' );
export const AbabilYoutube = createComponent( 'ababil-youtube' );
export const AbabilYoutubeSubscribeButton = createComponent( 'ababil-youtube-subscribe-button' );
