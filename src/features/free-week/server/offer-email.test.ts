import { describe, expect, it } from "vitest";
import { renderOfferEmail } from "./offer-email";

const URL_EN = "https://truckerhq.us/free-week?ref=3f2c1a9e-8b7d-4c6e-9f10-2a3b4c5d6e7f";

describe("renderOfferEmail", () => {
  it("restates the offer and links to the details form in English", () => {
    const { subject, html } = renderOfferEmail({ locale: "EN", mcNumber: "123456", detailsUrl: URL_EN });
    expect(subject).toBe("Your first week of dispatch is free");
    expect(html).toContain("for MC 123456.");
    expect(html).toContain("<li>0% dispatch fee on every load for your first 7 days.</li>");
    expect(html).toContain("<li>After that, our normal fee: 3% of each load.</li>");
    expect(html).toContain("<li>No card and no contract.</li>");
    expect(html).toContain("<li>For new Trucker HQ clients only, once per MC number.</li>");
    expect(html).toContain(`href="${URL_EN}"`);
    expect(html).toContain("Send my details");
  });

  it("writes the Russian version for RU", () => {
    const { subject, html } = renderOfferEmail({
      locale: "RU",
      mcNumber: "123456",
      detailsUrl: "https://truckerhq.us/ru/free-week?ref=x",
    });
    expect(subject).toBe("Первая неделя диспетчинга бесплатно");
    expect(html).toContain("для MC 123456.");
    expect(html).toContain('href="https://truckerhq.us/ru/free-week?ref=x"');
  });

  it("escapes every dynamic value", () => {
    const { html } = renderOfferEmail({
      locale: "EN",
      mcNumber: "<b>1</b>",
      detailsUrl: 'https://x.test/?a="><script>',
    });
    expect(html).toContain("MC &lt;b&gt;1&lt;/b&gt;");
    expect(html).toContain('href="https://x.test/?a=&quot;&gt;&lt;script&gt;"');
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<b>1</b>");
  });
});
