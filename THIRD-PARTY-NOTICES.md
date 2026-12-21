# Third-Party Notices

Ababil Player Pro is licensed under the GNU General Public License v2 or later
(see `LICENSE`). It bundles or builds on the following third-party works.

## PHP libraries (`vendor/`)

| Library | Version | License |
|---|---|---|
| level-2/dice | 4.0.4 | BSD-2-Clause |
| composer/installers | 2.3.0 | MIT |
| mundschenk-at/check-wp-requirements | 2.1.1 | GPL-2.0-or-later |
| typisttech/imposter | 0.6.1 | MIT |
| typisttech/imposter-plugin | 0.6.2 | MIT |

## JavaScript libraries bundled into `dist/`

| Library | License |
|---|---|
| Plyr | MIT |
| hls.js | Apache-2.0 |
| Fuse.js | Apache-2.0 |
| Stencil (`@stencil/core`) | MIT |
| Alpine.js | MIT |
| React / React DOM | MIT |
| react-select | MIT |
| recharts | MIT |
| date-fns | MIT |
| lucide-react | ISC |
| react-color | MIT |
| nanoid | MIT |
| memoize-one | MIT |
| debounce-promise | MIT |
| @codemirror/* and @uiw/react-codemirror | MIT |
| @emotion/cache | MIT |
| @bsf/force-ui | ISC |

## Remotely loaded services (not bundled)

| Service | Purpose | Terms |
|---|---|---|
| YouTube / Vimeo | Embedded video playback | See `readme.txt` → External services |
| PayPal | Donation button on the About screen | https://www.paypal.com/privacy |
| Bunny.net | Optional CDN chosen by the site owner | https://bunny.net/terms/ |

## Notes

- MIT, BSD-2-Clause, ISC and Apache-2.0 are compatible with GPLv2-or-later distribution.
- `@surecart/components-react` was listed in `package.json` but is not imported anywhere
  in `src/`, so no SureCart code is bundled. The dependency has been removed.
- Minified bundles should keep their upstream copyright notices. Add them here as
  each bundle is rebuilt.
