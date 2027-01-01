import type { Metadata, Viewport } from 'next'
import Script from 'next/script'
import './globals.css'

const META_PIXEL_ID = '2139322087019311'

export const metadata: Metadata = {
  title: 'Protocolo Limpa Dor',
  description:
    'Descubra o truque natural caseiro de 9 dias que ajuda a eliminar as dores nas articulações e a inflamação causada por parasitas.',
  openGraph: {
    title: 'Protocolo Limpa Dor',
    description:
      'Descubra o truque natural caseiro de 9 dias que ajuda a eliminar as dores nas articulações e a inflamação causada por parasitas.',
  },
  icons: {
    icon: '/funnel-images/logo.webp',
    apple: '/funnel-images/logo.webp',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#ffffff',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-PT" className="scroll-smooth" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
        <link
          rel="preload"
          href="https://scripts.converteai.net/aca3d7a1-002f-4f56-8bba-9155bc21b194/players/6b36988e0e5c2fac86ecf09a/v4/player.js"
          as="script"
        />
        <link
          rel="preload"
          href="https://scripts.converteai.net/lib/js/smartplayer-wc/v4/smartplayer.js"
          as="script"
        />
        <link
          rel="preload"
          href="https://cdn.converteai.net/aca3d7a1-002f-4f56-8bba-9155bc21b194/6b369878635a45d31e8e7e19/main.m3u8"
          as="fetch"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="https://scripts.converteai.net/aca3d7a1-002f-4f56-8bba-9155bc21b194/players/6b368aefd8a6f93e1649bd43/v4/player.js"
          as="script"
        />
        <link
          rel="preload"
          href="https://cdn.converteai.net/aca3d7a1-002f-4f56-8bba-9155bc21b194/6b368ac13123cb4258a70853/main.m3u8"
          as="fetch"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="https://scripts.converteai.net/aca3d7a1-002f-4f56-8bba-9155bc21b194/players/6b36a1db635a45d31e8e8195/v4/player.js"
          as="script"
        />
        <link
          rel="preload"
          href="https://cdn.converteai.net/aca3d7a1-002f-4f56-8bba-9155bc21b194/6b36a1d328fb5cf6de128147/main.m3u8"
          as="fetch"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="https://scripts.converteai.net/aca3d7a1-002f-4f56-8bba-9155bc21b194/players/6b37e8853a1bd7e33d7f2982/v4/player.js"
          as="script"
        />
        <link
          rel="preload"
          href="https://cdn.converteai.net/aca3d7a1-002f-4f56-8bba-9155bc21b194/6b37e81e6de3707cc87bb9c5/main.m3u8"
          as="fetch"
          crossOrigin="anonymous"
        />
        <link rel="dns-prefetch" href="https://cdn.converteai.net" />
        <link rel="dns-prefetch" href="https://scripts.converteai.net" />
        <link rel="dns-prefetch" href="https://images.converteai.net" />
        <link rel="dns-prefetch" href="https://license.vturb.com" />
      </head>
      <body className="antialiased bg-white text-[#030712]" suppressHydrationWarning>
        <Script id="vturb-plt" strategy="afterInteractive">
          {`!function(i,n){i._plt=i._plt||(n&&n.timeOrigin?n.timeOrigin+n.now():Date.now())}(window,performance);`}
        </Script>
        <Script
          id="utmify-utms"
          src="https://cdn.utmify.com.br/scripts/utms/latest.js"
          strategy="afterInteractive"
          data-utmify-prevent-xcod-sck=""
          data-utmify-prevent-subids=""
        />
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${META_PIXEL_ID}');
fbq('track', 'PageView');
fbq('track', 'ViewContent', { content_name: 'Protocolo Limpa Dor' });`}
        </Script>
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: 'none' }}
            src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
            alt=""
          />
          <img
            height="1"
            width="1"
            style={{ display: 'none' }}
            src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=ViewContent&noscript=1`}
            alt=""
          />
        </noscript>
        {children}
      </body>
    </html>
  )
}
