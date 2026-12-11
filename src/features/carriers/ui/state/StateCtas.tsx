import { Button } from "@/shared/ui/Button";
import { ButtonRow } from "@/shared/ui/ButtonRow";
import { Eyebrow } from "@/shared/ui/Eyebrow";

export function StateCtas({
  stateName,
  dispatchCtaEyebrow,
  dispatchCtaTitle,
  dispatchCtaBody,
  hireCtaBody,
}: {
  stateName: string;
  dispatchCtaEyebrow: string;
  dispatchCtaTitle: string;
  dispatchCtaBody: string;
  hireCtaBody: string;
}) {
  return (
    <section className="mx-auto grid w-full max-w-6xl gap-5 px-4 py-8 sm:px-6 md:py-14">
      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-control bg-green p-1.5">
          <div className="flex h-full flex-col gap-3.5 rounded-md border-[1.5px] border-white/70 p-6 text-offwhite">
            <Eyebrow tone="amberOnGreen">
              {dispatchCtaEyebrow}
            </Eyebrow>
            <div className="font-display text-4xl font-extrabold uppercase leading-[0.95]">
              {dispatchCtaTitle}
            </div>
            <div className="flex-1 text-base leading-relaxed text-on-green">
              {dispatchCtaBody}
            </div>
            <ButtonRow>
              <Button href="/dispatch" size="lg">
                See dispatch
              </Button>
            </ButtonRow>
          </div>
        </div>
        <div className="flex flex-col gap-3.5 rounded-control bg-asphalt p-6 text-offwhite shadow-[inset_0_0_0_1.5px_rgba(247,247,245,.14)]">
          <Eyebrow tone="amber">
            HIRING IN {stateName.toUpperCase()}?
          </Eyebrow>
          <div className="font-display text-4xl font-extrabold uppercase leading-[0.95]">
            Find CDL drivers near you
          </div>
          <div className="flex-1 text-base leading-relaxed text-on-dark-soft">
            {hireCtaBody}
          </div>
          <ButtonRow>
            <Button href="/hire-drivers" variant="outlineLight" size="lg">
              Hire drivers
            </Button>
          </ButtonRow>
        </div>
      </div>
    </section>
  );
}
