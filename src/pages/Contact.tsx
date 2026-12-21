import { ChannelList } from "@/components/ChannelList";
import { EmailBlock } from "@/components/EmailBlock";
import { PageIntro } from "@/components/PageIntro";
import { Reveal } from "@/components/Reveal";
import { useTitle } from "@/lib/useTitle";
import { wrap } from "@/lib/wrap";

export default function Contact() {
  useTitle("Contact");
  return (
    <>
      <PageIntro kicker="Contact" title="Say hello" lede="For project inquiries, tell me what you’re building and when you need it." />
      <div className={`${wrap} pb-28 md:pb-40`}>
        <Reveal className="glass panel p-6 md:p-12">
          <EmailBlock />
        </Reveal>
        <section aria-labelledby="channels-h" className="mt-16 grid gap-8 md:mt-24 lg:grid-cols-12 lg:gap-6">
          <Reveal className="lg:col-span-5">
            <h2 id="channels-h" className="display text-[clamp(2rem,3.8vw,4rem)] leading-tight">
              Everywhere <span className="editorial text-sea">else</span>
            </h2>
          </Reveal>
          <Reveal className="min-w-0 lg:col-span-7">
            <ChannelList className="text-base sm:text-lg" />
          </Reveal>
        </section>
      </div>
    </>
  );
}
