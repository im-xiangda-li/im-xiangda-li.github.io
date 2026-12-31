# Xiangda Li — personal portfolio

A static, dependency-free portfolio with an editorial layout, responsive artwork, project details, accessible navigation and reduced-motion support. Live site: https://im-xiangda-li.github.io/.

## Run locally

```sh
git clone https://github.com/im-xiangda-li/im-xiangda-li.github.io.git
cd im-xiangda-li.github.io
python3 -m http.server 8000
```

Open http://localhost:8000. No API keys, account credentials, package installation or build step are required. To publish a fork, use GitHub Pages or any static hosting provider.

## Make it yours

- Edit `index.html` (content, profile links, metadata) and `style.css` (design tokens and styles).
- Replace the portrait, project artwork, organisation marks, favicon, canonical URL and sitemap with your own assets and identity.
- The contact form is optional. `contact-config.js` enables the public form only on its configured HTTPS hostname. Forks and local previews do not send messages to the original author's inbox. Configure your own hostname and **public submission URL**, or leave `publicFormUrl` empty to disable the embed. The LinkedIn contact link remains available without JavaScript. The hostname guard prevents accidental use; it is not access control.
- Never put API keys, Sheets IDs that grant access, OAuth tokens, service-account JSON, or private contact messages in the frontend, repository, or build output. The live site uses a public form endpoint with private, server-side storage; the submission URL is intentionally public and gives no permission to read the inbox.

## License

The original website **source code** (HTML markup and structure, CSS, JavaScript, and code documentation) is released under the [MIT License](LICENSE). The license does not grant rights to the author's name, likeness, personal profile copy, portrait, original illustrations, credentials, third-party logos, or brand marks. These content and media assets are excluded from the software license; replace them before reusing or redistributing the design. Third-party trademarks remain the property of their respective owners. Bundled font files are distributed under their respective SIL Open Font Licenses in `assets/fonts/`.
