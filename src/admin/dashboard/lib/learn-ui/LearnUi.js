import { useState, useEffect } from 'react';
import apiFetch from '@wordpress/api-fetch';
import useLearnUi from '../useLearnUi';
import LearnUiChapters from './LearnUiChapters';
import LearnUiSkeleton from './LearnUiSkeleton';
import LearnHowDialog from './LearnHowDialog';

const LearnUi = ( {
	chapters: initialChapters = [],
	endpoints = null,
	className = '',
	onProgressChange,
} ) => {
	const [ apiChapters, setApiChapters ] = useState( [] );
	const [ isLoading, setIsLoading ] = useState( false );
	const [ error, setError ] = useState( null );

	// Fetch chapters from API if endpoint is provided
	useEffect( () => {
		if ( ! endpoints?.get ) {
			return;
		}

		const abortController = new AbortController();

		setIsLoading( true );
		setError( null );

		apiFetch( {
			path: endpoints.get,
			signal: abortController.signal,
		} )
			.then( ( response ) => {
				setApiChapters( response );
				setIsLoading( false );
			} )
			.catch( ( err ) => {
				setError( err.message || 'Failed to load chapters' );
				setIsLoading( false );
			} );

		return () => {
			abortController.abort();
		};
	}, [ endpoints?.get ] );

	// Determine which chapters to use - API data or prop data
	const chaptersToUse = endpoints?.get ? apiChapters : initialChapters;

	const {
		chapters,
		updateStepCompletion,
		firstIncompleteChapterId,
		progressStats,
		learnHowDialogOpen,
		currentLearnHowItem,
		openLearnHowDialog,
		setLearnHowDialogOpen,
	} = useLearnUi( {
		initialChapters: chaptersToUse,
		saveEndpoint: endpoints?.set,
	} );

	// Call progress change callback if provided
	if ( onProgressChange && typeof onProgressChange === 'function' ) {
		onProgressChange( progressStats );
	}

	if ( isLoading ) {
		return (
			<div className={ `flex flex-col gap-2 ${ className } !bg-transparent` }>
				<LearnUiSkeleton />
			</div>
		);
	}

	if ( error ) {
		return (
			<div className={ className }>
				<div className="text-error p-4">
					{ error }
				</div>
			</div>
		);
	}

	if ( ! chapters || chapters.length === 0 ) {
		return null;
	}

	return (
		<div className={ className }>
			<LearnUiChapters
				chapters={ chapters }
				defaultValue={ firstIncompleteChapterId }
				onStepCompletionChange={ updateStepCompletion }
				onLearnHowClick={ openLearnHowDialog }
			/>

			<LearnHowDialog
				open={ learnHowDialogOpen }
				setOpen={ setLearnHowDialogOpen }
				item={ currentLearnHowItem }
			/>
		</div>
	);
};

export default LearnUi;
