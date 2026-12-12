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
      <PageIntro
        kicker="Contact"
        title="Say hello"
        lede="Email reaches me directly. There is no form here. The button opens your own mail app."
      />

      <div className={`${wrap} pb-28 md:pb-40`}>
        <Reveal>
          <EmailBlock />
        </Reveal>

        <Reveal className="mt-24">
          <h2 className="label mb-4">Everywhere else</h2>
          <ChannelList className="text-lg" />
        </Reveal>
      </div>
    </>
  );
}
