// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FreeWeekDetailsForm } from "./FreeWeekDetailsForm";

const REF = "3f2c1a9e-8b7d-4c6e-9f10-2a3b4c5d6e7f";

afterEach(() => vi.unstubAllGlobals());

describe("FreeWeekDetailsForm", () => {
  it("sends the details with the claim ref and the chosen contact method", async () => {
    const fetchMock = vi.fn(async () => new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    render(<FreeWeekDetailsForm claimRef={REF} />);

    await userEvent.type(screen.getByLabelText(/^Company name/), "Volga Freight");
    await userEvent.type(screen.getByLabelText(/^Your name/), "Ivan");
    await userEvent.type(screen.getByLabelText(/^Best phone/), "3125550123");
    await userEvent.click(screen.getByRole("radio", { name: "Telegram" }));
    await userEvent.click(screen.getByRole("button", { name: "Send my details" }));

    expect(await screen.findByText("Thanks, we've got it")).toBeInTheDocument();
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("/api/free-week-details");
    expect(JSON.parse(init.body as string)).toMatchObject({
      ref: REF,
      companyName: "Volga Freight",
      contactName: "Ivan",
      phone: "3125550123",
      contactMethod: "telegram",
      language: "EN",
    });
  });

  it("shows server field errors in the visitor's language", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json(
          { error: "Enter a valid US phone number", fields: { phone: "Enter a valid US phone number" } },
          { status: 400 },
        ),
      ),
    );
    render(<FreeWeekDetailsForm lang="RU" claimRef={null} />);
    await userEvent.type(screen.getByLabelText(/^Название компании/), "Volga");
    await userEvent.type(screen.getByLabelText(/^Ваше имя/), "Иван");
    await userEvent.type(screen.getByLabelText(/^Лучший номер/), "123");
    await userEvent.click(screen.getByRole("button", { name: "Отправить данные" }));
    expect(await screen.findByText("Введите номер телефона в США")).toBeInTheDocument();
  });
});
