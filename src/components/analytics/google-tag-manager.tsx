// Google Tag Manager — container GTM-N7HN5TV4.
// Server component (no client JS of its own). The two head tags are rendered
// verbatim from the GTM install snippet; the noscript iframe is the standard
// body companion for environments without JavaScript.
const GTM_ID = "GTM-N7HN5TV4";

const gtmBootstrap = `
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
`;

export function GoogleTagManager() {
  return (
    <>
      <script
        async
        src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`}
      />
      <script dangerouslySetInnerHTML={{ __html: gtmBootstrap }} />
    </>
  );
}

export function GoogleTagManagerNoScript() {
  return (
    <noscript>
      <iframe
        src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
        height="0"
        width="0"
        title="Google Tag Manager"
        style={{ display: "none", visibility: "hidden" }}
      />
    </noscript>
  );
}
