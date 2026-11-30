import { WhatsAppIcon, WHATSAPP_NUMBER } from "@/components/WhatsAppButton";
import { CrochetIcon, YarnIcon } from "@/components/CrochetIcons";

const CUSTOM_BUILD_LINK = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "Hi Croche Box! I'd like to craft my own custom piece. Can we discuss the design?"
)}`;

// A contact CTA, not a category or a catalog product.
export default function CustomBuildCard({ showPromo = true }) {
  return (
    <div className="group relative flex h-full flex-col bg-[#F4EEDC] rounded-2xl overflow-hidden border border-[#E4D8BA] transition-all duration-300 hover:shadow-md">
      <div className="relative aspect-[4/3] w-full bg-gradient-to-br from-[#F7EDCB] via-[#F2E8D2] to-[#E4EAD9] flex items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <span className="w-12 h-12 rounded-full bg-[#FAF6EC]/85 border border-[#DCCFAF] flex items-center justify-center">
            <CrochetIcon className="w-7 h-7 text-[#6C755C]" />
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-widest text-[#6C755C]">
            One of a kind
          </span>
        </div>

        <a
          href={CUSTOM_BUILD_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute bottom-2.5 inset-x-3 inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 rounded-full bg-[#FCFAF4]/95 border border-[#D6CDB4] text-[11px] font-semibold tracking-wide text-[#28231E] hover:bg-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7E876F]"
        >
          <WhatsAppIcon className="w-3.5 h-3.5" />
          <span>Craft Your Own</span>
        </a>
      </div>

      {showPromo && (
        <div className="flex flex-1 flex-col items-center justify-center gap-1.5 px-4 py-3 text-center">
          <p className="font-serif text-base sm:text-lg leading-snug text-[#28231E]">
            Didn’t find what you want?
          </p>
          <p className="text-[11px] leading-relaxed text-[#7A7263] max-w-[15rem]">
            Tell us your idea and we’ll handcraft a one-of-a-kind piece just for
            you.
          </p>
        </div>
      )}

      <div
        className={`p-3.5 flex items-center justify-between gap-2 ${
          showPromo ? "border-t border-[#E4D8BA]/70" : "flex-1"
        }`}
      >
        <div className="min-w-0">
          <h3 className="font-serif text-base sm:text-lg text-[#28231E] font-medium truncate">
            Custom Build
          </h3>
          <p className="text-[11px] text-[#827A6D] mt-0.5 truncate">
            Your idea, handcrafted
          </p>
        </div>
        <span className="w-7 h-7 shrink-0 rounded-full bg-[#F3EACB] border border-[#E6DAC0] flex items-center justify-center text-[#2C2621]">
          <YarnIcon className="w-3.5 h-3.5" />
        </span>
      </div>
    </div>
  );
}
