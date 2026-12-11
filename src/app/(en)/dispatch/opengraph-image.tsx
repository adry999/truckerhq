import { ogImageSize, ogImageContentType, renderOgImage } from "@/shared/seo/og";

export const size = ogImageSize;
export const contentType = ogImageContentType;

export default function OpengraphImage() {
  return renderOgImage({
    theme: "green",
    kicker: "Truck Dispatch · 24/7",
    heading: "3% of the load. Not 6–8%.",
    headingSize: 116,
    paragraph: "Dispatchers on every US time zone.",
    big: "Truck dispatch for 3%.",
  });
}
