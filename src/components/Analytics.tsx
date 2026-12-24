import Script from "next/script";

// Vercel Web Analytics without the npm package: the queue stub plus the script Vercel serves on every deployment.
// Turn it on in Vercel > Project > Analytics. Locally the script 404s, which is harmless.
export function Analytics() {
  if (process.env.NODE_ENV !== "production") return null;
  return (
    <>
      <Script id="va-init" strategy="afterInteractive">
        {`window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };`}
      </Script>
      <Script src="/_vercel/insights/script.js" strategy="afterInteractive" />
    </>
  );
}
