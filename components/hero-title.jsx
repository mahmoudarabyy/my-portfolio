import Reveal from "./reveal";

export default function HeroTitle({ title }) {
  const words = title.trim().split(/\s+/);
  const middle = Math.floor(words.length / 2);
  const lines = words.length < 4 ? [words] : [words.slice(0, middle), words.slice(middle)];

  return (
    <h1 className="intro-headline" aria-label={title}>
      {lines.map((line, index) => (
        <Reveal as="span" key={index} className="intro-line" delay={index * 90}>
          {line.join(" ")}
        </Reveal>
      ))}
    </h1>
  );
}
