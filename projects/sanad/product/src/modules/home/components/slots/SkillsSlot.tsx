export type SkillsSlotProps = {
  userId: string;
  locale: 'en' | 'ar';
};

// Slot for task 22-skills: the skill profile, practical assessments and
// certificates summary on the home screen. Returns null until that task
// fills it.
export async function SkillsSlot(_props: SkillsSlotProps): Promise<null> {
  return null;
}
