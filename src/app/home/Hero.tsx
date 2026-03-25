import Link from "next/link";
import { FlexboxSpacer } from "components/FlexboxSpacer";
import { AutoTypingResume } from "home/AutoTypingResume";

export const Hero = () => {
  return (
    <section className="lg:flex lg:h-[825px] lg:items-center lg:justify-center">
      <FlexboxSpacer maxWidth={200} minWidth={0} className="hidden lg:block" />
      <div className="mx-auto max-w-xl pt-8 text-center lg:mx-0 lg:grow lg:-mt-40">
        <h1 className="bg-gradient-to-r from-stone-800 to-black bg-clip-text pb-2 text-4xl font-bold text-transparent lg:text-5xl">
          轻松创建
          <br />
          专业简历
        </h1>
        <Link
          href="/resume-builder"
          className="btn-primary mt-6 bg-gradient-to-r from-stone-800 to-black lg:mt-14"
        >
          创建简历 <span aria-hidden="true">→</span>
        </Link>
      </div>
      <FlexboxSpacer maxWidth={225} minWidth={50} className="hidden lg:block" />
      <div className="mt-6 flex justify-center lg:mt-4 lg:block lg:grow">
        <AutoTypingResume />
      </div>
    </section>
  );
};
