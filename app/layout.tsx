import type { Metadata } from "next";
import { Suspense } from "react";
import { Nunito } from "next/font/google";
import { PT_Sans } from "next/font/google";
import { Instrument_Serif } from "next/font/google";
import { Inter } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { QueryProvider } from "@/app/providers";
import { GlobalLoader } from "@/components/shared/GlobalLoader";
import StyledComponentsRegistry from "@/lib/registry";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const nunito = Nunito({
    variable: "--font-nunito",
    subsets: ["latin"],
});

const ptSans = PT_Sans({
    variable: "--font-pt-sans",
    subsets: ["latin"],
    weight: ["400", "700"],
});

const instrumentSerif = Instrument_Serif({
    variable: "--font-instrument-serif",
    subsets: ["latin"],
    weight: ["400"],
    style: ["normal", "italic"],
});

const inter = Inter({
    variable: "--font-inter",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    metadataBase: new URL(siteUrl),
    title: {
        default: "Anveshna | Watch Anime Online",
        template: "%s | Anveshna",
    },
    description:
        "A quieter home for anime. An endless shelf, a player that gets out of the way, and Pippo, a guide that remembers where you left off.",
    applicationName: "Anveshna",
    keywords: [
        "anime streaming",
        "watch anime online",
        "anime search",
        "trending anime",
        "anime recommendations",
        "hls anime chat",
        "ai recommendation of anime",
    ],
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            "max-snippet": -1,
            "max-image-preview": "large",
            "max-video-preview": -1,
        },
    },
    openGraph: {
        title: "Anveshna | Watch Anime Online",
        description:
            "A quieter home for anime. An endless shelf, a player that gets out of the way, and Pippo, a guide that remembers where you left off.",
        url: "/",
        siteName: "Anveshna",
        type: "website",
        images: [
            {
                url: "/og-image.png",
                width: 1200,
                height: 630,
                alt: "Anveshna",
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        title: "Anveshna | Watch Anime Online",
        description:
            "A quieter home for anime. An endless shelf, a player that gets out of the way, and Pippo, a guide that remembers where you left off.",
        images: ["/og-image.png"],
    },
    icons: {
        icon: "/favicon.png",
    },
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" className="dark" suppressHydrationWarning>
            <head>
                <script
                    defer
                    src="https://cloud.umami.is/script.js"
                    data-website-id="79f5ac77-a884-49cf-92a7-8d7bbeefe0c8"
                ></script>
            </head>
            <body
                className={`${nunito.variable} ${ptSans.variable} ${instrumentSerif.variable} ${inter.variable} antialiased relative hide-scrollbar`}
            >
                <StyledComponentsRegistry>
                    <QueryProvider>
                        <ThemeProvider
                            attribute="class"
                            defaultTheme="dark"
                            enableSystem={false}
                            disableTransitionOnChange
                        >
                            <div className="texture" />
                            <Suspense fallback={null}>
                                <GlobalLoader />
                            </Suspense>
                            {children}
                        </ThemeProvider>
                    </QueryProvider>
                </StyledComponentsRegistry>
            </body>
        </html>
    );
}
