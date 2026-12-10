import { FadeIn } from "@/components/ui/fade-in";

export function ValueProposition() {
  return (
    <section className="section-padding bg-gray-50">
      <div className="container-width">
        <div className="mx-auto max-w-5xl text-center">
          <FadeIn direction="up">
            <p className="text-lg text-gray-700 leading-7 font-medium">
              SuperGuardian is a specialist self-managed super fund (SMSF)
              Administrator founded in 2002, providing Accountants, Trustees and
              Financial Advisers with the information, tools and support they
              need to make informed decisions and support their clients’ wealth
              creation goals.
            </p>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
