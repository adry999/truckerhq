import { ogImageSize, ogImageContentType, renderOgImage } from "@/shared/seo/og";

export const size = ogImageSize;
export const contentType = ogImageContentType;

export default function OpengraphImage() {
  return renderOgImage({
    theme: "green",
    kicker: "Free · Coming Soon",
    heading: "Compliance Alerts by Text",
    headingSize: 108,
    paragraph: "Join the waitlist. We'll text you when alerts go live.",
    big: "Built on FMCSA data",
  });
}
