import type { PageCopy } from "@/content/page-copy";
import type { Speaker } from "@/content/types";

/** The labels around a speaker's details, edited under Pages → Speakers in Studio. */
export type SpeakerLabels = Pick<
  PageCopy<"speakersPage">,
  | "artistLabel"
  | "workingTitleLabel"
  | "pronunciationLabel"
  | "pronounsLabel"
  | "basedInLabel"
  | "funFactLabel"
  | "photoCreditLabel"
>;

/**
 * The small facts under a bio: the employer's disclaimer, how to say the name,
 * pronouns, home city, a fun fact, the photographer. Each shows only when it
 * is filled in Studio, so past speakers render nothing here.
 */
export function SpeakerFacts({ speaker, labels }: { speaker: Speaker; labels: SpeakerLabels }) {
  const facts = [
    { label: labels.pronunciationLabel, value: speaker.pronunciation },
    { label: labels.pronounsLabel, value: speaker.pronouns },
    { label: labels.basedInLabel, value: speaker.basedIn },
    { label: labels.funFactLabel, value: speaker.funFact },
  ].filter((fact) => fact.value);

  return (
    <>
      {speaker.disclaimer ? (
        <p className="mt-6 max-w-2xl text-small text-muted">{speaker.disclaimer}</p>
      ) : null}
      {facts.length > 0 ? (
        <dl className="mt-10 max-w-2xl border-t border-rule">
          {facts.map((fact) => (
            <div key={fact.label} className="grid grid-cols-3 gap-x-6 border-b border-rule py-3 text-small">
              <dt className="text-muted">{fact.label}</dt>
              <dd className="col-span-2 text-ink-200">{fact.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {speaker.photoCredit ? (
        <p className="mt-4 text-small text-muted">{`${labels.photoCreditLabel} ${speaker.photoCredit}`}</p>
      ) : null}
    </>
  );
}
