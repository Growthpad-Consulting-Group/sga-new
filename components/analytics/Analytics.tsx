import Script from 'next/script'

// Tracking IDs carried over from the previous site (sgasecurity.com).
// Google tags (GA4, Universal Analytics, Google Ads) share one gtag.js script.
const GOOGLE_TAG_IDS = [
  'G-VSSRHL68TZ', // GA4
  'G-WEFY9YS9KM', // GA4
  'UA-118348286-1', // Universal Analytics (legacy)
  'UA-70677654-11', // Universal Analytics (legacy)
  'AW-16483539651', // Google Ads
]
const FB_PIXEL_ID = '3063665537227689'

export default function Analytics() {
  const configCalls = GOOGLE_TAG_IDS.map((id) => `gtag('config', '${id}');`).join('\n')

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_TAG_IDS[0]}`} strategy="afterInteractive" />
      <Script id="google-tags" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
${configCalls}`}
      </Script>
      <Script id="fb-pixel" strategy="afterInteractive">
        {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${FB_PIXEL_ID}');
fbq('track', 'PageView');`}
      </Script>
    </>
  )
}
