import type { Metadata } from 'next';
import { StoryExperience } from '@/components/story/StoryExperience';

export const metadata: Metadata = {
  title: 'Yukti | The Universe Within You — Story',
  description:
    'Enter the story of Yukti: meet Krishna, witness the five Panch Tatva islands awaken, and scroll into the living universe.',
};

export default function StoryPage() {
  return <StoryExperience />;
}
