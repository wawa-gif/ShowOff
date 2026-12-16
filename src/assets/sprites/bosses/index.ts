import theClockSprite from './the_clock.png';
import theClockCorruptedSprite from './the_clock_corrupted.png';
import theExaminerSprite from './the_examiner.png';
import theExaminerCorruptedSprite from './the_examiner_corrupted.png';
import theFinalExamSprite from './the_final_exam.png';
import theFinalExamCorruptedSprite from './the_final_exam_corrupted.png';
import theLibrarianSprite from './the_librarian.png';
import theLibrarianCorruptedSprite from './the_librarian_corrupted.png';
import theLinguistSprite from './the_linguist.png';
import theLinguistCorruptedSprite from './the_linguist_corrupted.png';
import theMathematicianSprite from './the_mathematician.png';
import theMathematicianCorruptedSprite from './the_mathematician_corrupted.png';
import thePrincipalSprite from './the_principal.png';
import thePrincipalCorruptedSprite from './the_principal_corrupted.png';
import theProfessorSprite from './the_professor.png';
import theProfessorCorruptedSprite from './the_professor_corrupted.png';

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

export const CORRUPTED_BOSS_SPRITE_SRC: Record<string, string> = {
  the_professor: theProfessorCorruptedSprite,
  the_librarian: theLibrarianCorruptedSprite,
  the_examiner: theExaminerCorruptedSprite,
  the_mathematician: theMathematicianCorruptedSprite,
  the_linguist: theLinguistCorruptedSprite,
  the_clock: theClockCorruptedSprite,
  the_principal: thePrincipalCorruptedSprite,
  the_final_exam: theFinalExamCorruptedSprite,
};

export function getBossSpriteSrc(
  bossId?: string | null,
  corrupted = false
): string {
  if (corrupted) {
    if (!bossId) return theFinalExamCorruptedSprite;
    return CORRUPTED_BOSS_SPRITE_SRC[bossId] ?? theFinalExamCorruptedSprite;
  }
  if (!bossId) return theFinalExamSprite;
  return BOSS_SPRITE_SRC[bossId] ?? theFinalExamSprite;
}
