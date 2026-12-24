import SiteImage from "./site-image";
import Reveal from "./reveal";

export default function HeroTitle({ title }) {
  const words = title.trim().split(/\s+/);
  const middle = Math.floor(words.length / 2);
  const lines = words.length < 4 ? [words] : [words.slice(0, middle), words.slice(middle)];

  return (
    <h1 className="intro-headline" aria-label={title}>
      {lines.map((line, index) => {
        const split = Math.ceil(line.length / 2);
        return (
          <Reveal as="span" key={index} className="intro-line" delay={index * 90}>
            {line.slice(0, split).join(" ")}{" "}
            <SiteImage
              src={index ? "/Hero/duck.png" : "/Hero/صورتي.png"}
              alt=""
              className="intro-sticker"
              sizes="88px"
              preload
            />{" "}
            {line.slice(split).join(" ")}
          </Reveal>
        );
      })}
    </h1>
  );
}
