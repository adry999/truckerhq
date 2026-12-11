import { ogImageSize, ogImageContentType, renderOgImage } from "@/shared/seo/og";
import { ruOgFontConfig } from "@/shared/seo/og-fonts-ru";

export const alt = "Trucker HQ — диспетчинг за 3% с груза, а не 6–8%";
export const size = ogImageSize;
export const contentType = ogImageContentType;

export default function OpengraphImage() {
  return renderOgImage({
    ...ruOgFontConfig,
    theme: "green",
    kicker: "Диспетчинг · 24/7",
    heading: "3% с груза. Не 6–8%.",
    headingSize: 100,
    paragraph: "Диспетчеры во всех часовых поясах США.",
    big: "Диспетчинг за 3%.",
  });
}
