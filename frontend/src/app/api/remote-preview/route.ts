import { NextResponse } from "next/server";

export async function GET() {
  try {
    const res = await fetch("https://interloc.eclipseindia.xyz/", {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
      },
      next: { revalidate: 30 },
    });
    if (!res.ok) {
      return NextResponse.redirect(new URL("/simulator", "https://interloc.eclipseindia.xyz/"));
    }
    let html = await res.text();

    const customStyle = `
      <base href="https://interloc.eclipseindia.xyz/">
      <style>
        /* Hide outer desktop navbar & scenario injector bar, but preserve in-app bottom tab bar */
        header:not([class*="homeHeader"]):not([class*="topAppBar"]),
        nav:not([class*="bottomTabBar"]):not([class*="tabBar"]),
        [class*="brandGroup"],
        [class*="navRightGroup"],
        [class*="simControlBarWrapper"],
        [class*="RightWorkspace"],
        [class*="devBtnContainer"],
        [class*="mobileViewSwitcher"] {
          display: none !important;
        }

        /* Make layout container fit cleanly */
        html, body {
          background: #f4f5f8 !important;
          margin: 0 !important;
          padding: 0 !important;
          overflow-x: hidden !important;
        }

        [class*="layoutContainer"] {
          padding: 0 !important;
          margin: 0 !important;
          display: block !important;
          background: transparent !important;
        }

        [class*="simulatorContainer"] {
          padding: 0 !important;
          margin: 0 !important;
          width: 100% !important;
          max-width: 100% !important;
        }

        [class*="scaleWrapper"] {
          transform: none !important;
          width: 100% !important;
          padding: 0 !important;
          margin: 0 !important;
        }

        /* Remove outer phone frame / borders / shadows so only the inner app shows */
        [class*="deviceFrame"] {
          border: none !important;
          box-shadow: none !important;
          padding: 0 !important;
          margin: 0 auto !important;
          width: 100% !important;
          max-width: 100% !important;
          height: 100vh !important;
          background: transparent !important;
          border-radius: 0 !important;
        }

        [class*="screenBody"] {
          border-radius: 0 !important;
          box-shadow: none !important;
          width: 100% !important;
          height: 100vh !important;
          padding: 0 !important;
        }

        /* Hide simulated hardware frame buttons & notches from remote */
        [class*="volumeUpButton"],
        [class*="volumeDownButton"],
        [class*="powerButton"],
        [class*="speakerEarpiece"],
        [class*="dynamicIsland"],
        [class*="statusBar"] {
          display: none !important;
        }
      </style>
    `;

    // Insert customStyle right after <head>
    html = html.replace("<head>", `<head>${customStyle}`);

    return new NextResponse(html, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
      },
    });
  } catch (error) {
    return new NextResponse("Error fetching remote preview", { status: 500 });
  }
}
