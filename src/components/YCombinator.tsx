import Image from "next/image";
import mark from "@/assets/marks/y-combinator.svg";

/** Y Combinator, named with its mark, sized to the text it sits in. */
export function YCombinator() {
  return (
    <span className="whitespace-nowrap">
      <Image src={mark} alt="" className="mr-[0.3em] inline-block size-[0.95em] align-[-0.1em]" />Y Combinator
    </span>
  );
}
