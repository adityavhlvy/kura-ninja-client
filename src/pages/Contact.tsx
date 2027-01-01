import { ChannelList } from "@/components/ChannelList";
import { EmailBlock } from "@/components/EmailBlock";
import { PageIntro } from "@/components/PageIntro";
import { useTitle } from "@/lib/useTitle";
import { wrap } from "@/lib/wrap";

export default function Contact() {
  useTitle("Contact");
  return (
    <>
      <PageIntro title="Say hello" lede="For project inquiries, tell me what you’re building and when you need it." />
      <div className={`${wrap} pb-28 md:pb-40`}>
        <div className="glass panel p-6 md:p-12">
          <EmailBlock />
        </div>
        <section aria-labelledby="channels-h" className="mt-16 grid gap-8 md:mt-24 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-5">
            <h2 id="channels-h" className="text-2xl font-semibold md:text-3xl">
              Everywhere else
            </h2>
          </div>
          <div className="min-w-0 lg:col-span-7">
            <ChannelList className="text-base sm:text-lg" />
          </div>
        </section>
      </div>
    </>
  );
}
