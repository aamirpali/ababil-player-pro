import apiFetch from "@wordpress/api-fetch";

// nonce and root
apiFetch.use(apiFetch.createNonceMiddleware(ababilPlayer.nonce));
apiFetch.use(
  apiFetch.createRootURLMiddleware(
    ababilPlayer.root + ababilPlayer.wpVersionString
  )
);

export default apiFetch;
