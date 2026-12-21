// import apiFetch from "@wordpress/api-fetch";
const { apiFetch } = wp;

// nonce and root
apiFetch.use(apiFetch.createNonceMiddleware(ababilPlayer.nonce));
apiFetch.use(
  apiFetch.createRootURLMiddleware(
    ababilPlayer.root + ababilPlayer.ababilVersionString
  )
);

export default apiFetch;
