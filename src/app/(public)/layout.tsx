import Script from "next/script";

// Google Analytics (GA4) loads only for public pages. /admin and /login live outside this route group,
// so they never load or report to it.
const GA_ID = "G-5ZSZXM0RCN";

export default function PublicLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="google-analytics" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}');`}
      </Script>
      {children}
    </>
  );
}
