import theClockSprite from './the_clock.png';
import theExaminerSprite from './the_examiner.png';
import theFinalExamSprite from './the_final_exam.png';
import theLibrarianSprite from './the_librarian.png';
import theLinguistSprite from './the_linguist.png';
import theMathematicianSprite from './the_mathematician.png';
import thePrincipalSprite from './the_principal.png';
import theProctorSprite from './the_proctor.png';
import theProfessorSprite from './the_professor.png';

export const BOSS_SPRITE_SRC: Record<string, string> = {
  the_professor: theProfessorSprite,
  the_librarian: theLibrarianSprite,
  the_examiner: theExaminerSprite,
  the_mathematician: theMathematicianSprite,
  the_linguist: theLinguistSprite,
  the_clock: theClockSprite,
  the_principal: thePrincipalSprite,
  the_final_exam: theFinalExamSprite,
};

export const PROCTOR_SPRITE_SRC: string = theProctorSprite;

export function getBossSpriteSrc(bossId?: string | null): string {
  if (!bossId) return theFinalExamSprite;
  return BOSS_SPRITE_SRC[bossId] ?? theFinalExamSprite;
}
