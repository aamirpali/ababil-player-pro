# Ababil Player Pro

A free WordPress video and audio player: YouTube, Vimeo, self-hosted HTML5, HLS and Bunny.net support, with a Media Hub, presets, captions, analytics, email capture, AI abilities and page-builder integrations.

## Features

- Gutenberg blocks plus Elementor, Divi, Beaver Builder and LearnDash integrations
- Media Hub with shortcodes and reusable video posts
- Player presets, branding, chapters, playlists, popups and overlays
- Self-hosted private video with expiring links
- Captions and subtitle support
- Analytics and email capture
- AI abilities over MCP

## Requirements

- WordPress 6.5 or newer
- PHP 7.4 or newer (tested on PHP 8.4)

## Installation

1. Download the latest release ZIP from the Releases page.
2. In WordPress, go to Plugins → Add New → Upload Plugin.
3. Upload the ZIP, install and activate.

## Development

The original development toolchain was not fully shipped with this repository, so the build has been reconstructed around the available source.

```bash
npm install --legacy-peer-deps
npx wp-scripts build --config webpack.config.js
```

Build output goes to `build/`. The `dist/` folder is the shipped, pre-built output.

Currently covered entries: dashboard, blocks, divi, beaver-builder, learndash, toolbar and the popup script. The Stencil component library source (`packages/components`) is not part of this repository, so `dist/components` is shipped pre-built.

## External services

YouTube, Vimeo, Bunny.net, PayPal and the optional email-updates endpoint are described in `readme.txt` under "External services". The plugin itself sends no telemetry.

## Support

- Knowledge base: https://freelancer.ameerbaksh.in/kb/
- Support ticket: https://freelancer.ameerbaksh.in/support/create-ticket.php
- GitHub: https://github.com/aamirpali

## License

GNU General Public License v2 or later. See `LICENSE`.

Third-party components and their licenses are listed in `THIRD-PARTY-NOTICES.md`.
