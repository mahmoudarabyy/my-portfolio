"use client";
import {useFormValue, PatchEvent, set} from 'sanity';

// Keep existing nested translations visible without rewriting published documents.
export default function ProjectEnglishInput(props) {
  const legacy = useFormValue(['en', props.schemaType.options.legacyEnglishKey]);
  return props.renderDefault({
    ...props,
    value: props.value ?? (typeof legacy === 'string' ? legacy : undefined),
    onChange: event => {
      const patches = PatchEvent.from(event).patches.map(patch =>
        patch.type === 'unset' && !patch.path?.length ? set('') : patch
      );
      props.onChange(PatchEvent.from(patches));
    },
  });
}
