// Import the real @emotion/react@11 API. Internally react@11's
// emotion-react.browser.esm.js does `import { registerStyles } from '@emotion/utils'`.
// That importer is a __virtual__ instance (react peer dep), and @emotion/utils@0.11
// (from emotion 10 via consumer-b) also exists as a bare cache copy.
import { css, jsx, Global } from '@emotion/react';
export const api = { css, jsx, Global };
export const style = css`color: red;`;
