# Coding assistant handoff

This repository is Johnson’s independent, static GitHub Pages portfolio. Preserve the approved white/cobalt design, minimal Home/Work/Contact navigation, 27 YouTube projects and CSS 3D hero film stack, scroll entrances, accessible modal, and reduced-motion behavior unless the user asks for changes.

`content.json` is the content authority. `app.js` applies its settings to the initial HTML and loads its projects. If changing the initial HTML copy, keep the content authority consistent. Public visitors see only published projects. The public editor has been retired. `/admin.html` redirects to the public portfolio. Do not restore a management link or public editor. Updates happen by editing `content.json` through authenticated GitHub, directly or using a coding assistant with repository write access. Do not add a fake browser login, public write API, hardcoded token, password or ChatGPT dependency. No backend runs on Pages.

All new user text must be inserted as DOM text, not unescaped HTML. Validate YouTube hosts and 11-character IDs. Keep email and WhatsApp links usable, modal keyboard focus working, iframe removed on close, and content visible with reduced motion or without IntersectionObserver.

Run JS syntax checks and validate JSON. For UI edits, check navigation, filtering, load more, video dialog, keyboard access, and mobile layout as available. Use no paid services without authorization. Only publish content intended for public viewing. Never include private drafts, tokens, cookies, auth bindings or credentials. The original server-backed source remains in the separate private `jason-portfolio` repository and must not be made public.


## Video category rule

For every future addition, verify the video's encoded frame dimensions (not the thumbnail or oEmbed preview size). Landscape videos (width greater than height) belong to `Brand film`. Keep portrait videos in `Video editing` until the owner requests a different editorial selection. The owner explicitly wants `RootRevive v10` (`aQpAghD68GM`) in `Video editing`. Preserve all current projects and ordering when sorting categories. If orientation cannot be verified, leave its category unchanged and report the uncertainty; never guess. Current verified Brand films: `Ayomie · Plantain chips` (`MLUusH5P88U`, 1920×1080) and `SwooshClash` (`b3K3QsDfObM`, 1280×720). Pollen3 (`6GFAVl-Kirs`) is verified portrait (1080×1920) and remains in Video editing. All 27 projects now have verified encoded dimensions from YouTube’s public adaptive video stream metadata: two landscape, 25 portrait.


## Presentation and interactions

Keep the first ten projects and load six more by appending cards, preserving existing nodes and moving keyboard focus to the first added video. Neutral “Selected edit” display titles retain their old labels in `sourceTitle`; do not invent client/campaign facts. Hide the role line when it duplicates the category. `width` and `height` are optional verified encoded dimensions: they control card and player proportions independently of category. Unknown dimensions use an uncropped 16:9 fallback; never infer encoded dimensions from a thumbnail. Known 4:3 YouTube thumbnail wrappers may have their padding cropped. Keep higher-resolution thumbnail fallbacks, short entrances, quick press feedback, and reduced-motion support. The contact reel and its controls are retired: keep the contact section compact and centered with an email icon and green WhatsApp button. Do not restore the separate Watch on YouTube link below the player; YouTube’s own player branding remains outside our control.

## Approved responsive gallery

Show landscape videos first, two across on desktop and one per row on mobile; then portrait videos, four across on desktop and two across on mobile including 320–440px widths. Keep the existing order within each format. Group formats without rebuilding existing cards on load more. Portrait previews and players use 9:16; landscape players use the verified source aspect ratio. Thumbnail padding is not the video format: portrait previews crop YouTube’s padded poster to the center portrait region. Preserve first-ten/load-six behavior, keyboard focus, lazy loading, and reduced motion. The homepage keeps the interactive film stack and three centered nav links; repeated slogan/skills strips and the large footer panel are removed. Footer is copyright only.
