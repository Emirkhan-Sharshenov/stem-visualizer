import type { PointTuple } from '../types';
import { PHYSICS_7_MORE } from './physics7';
import { PHYSICS_8_MORE } from './physics8';
import { PHYSICS_9_MORE } from './physics9';
import { PHYSICS_10_MORE } from './physics10';
import { PHYSICS_11_MORE } from './physics11';
import { CHEMISTRY_8_MORE } from './chemistry8';
import { CHEMISTRY_9_MORE } from './chemistry9';
import { CHEMISTRY_10_MORE } from './chemistry10';
import { CHEMISTRY_11_MORE } from './chemistry11';
import { BIOLOGY_5_MORE } from './biology5';
import { BIOLOGY_6_MORE } from './biology6';
import { BIOLOGY_7_MORE } from './biology7';
import { BIOLOGY_8_MORE } from './biology8';
import { BIOLOGY_9_MORE } from './biology9';
import { BIOLOGY_10_MORE } from './biology10';
import { BIOLOGY_11_MORE } from './biology11';
import { MATHEMATICS_5_MORE } from './mathematics5';
import { MATHEMATICS_6_MORE } from './mathematics6';
import { MATHEMATICS_7_MORE } from './mathematics7';
import { MATHEMATICS_8_MORE } from './mathematics8';
import { MATHEMATICS_9_MORE } from './mathematics9';
import { MATHEMATICS_10_MORE } from './mathematics10';
import { MATHEMATICS_11_MORE } from './mathematics11';
import { ASTRONOMY_11_MORE } from './astronomy11';
import { UNIVERSITY_MORE } from './university';

/* Extra detail for the textbook, by topic id: examples from life, surprising facts, worked problems and common
   mistakes. index.ts adds these points after each topic's own ones, so the topic quizzes use them too. */

export const DETAIL: Record<string, PointTuple[]> = {
  ...PHYSICS_7_MORE,
  ...PHYSICS_8_MORE,
  ...PHYSICS_9_MORE,
  ...PHYSICS_10_MORE,
  ...PHYSICS_11_MORE,
  ...CHEMISTRY_8_MORE,
  ...CHEMISTRY_9_MORE,
  ...CHEMISTRY_10_MORE,
  ...CHEMISTRY_11_MORE,
  ...BIOLOGY_5_MORE,
  ...BIOLOGY_6_MORE,
  ...BIOLOGY_7_MORE,
  ...BIOLOGY_8_MORE,
  ...BIOLOGY_9_MORE,
  ...BIOLOGY_10_MORE,
  ...BIOLOGY_11_MORE,
  ...MATHEMATICS_5_MORE,
  ...MATHEMATICS_6_MORE,
  ...MATHEMATICS_7_MORE,
  ...MATHEMATICS_8_MORE,
  ...MATHEMATICS_9_MORE,
  ...MATHEMATICS_10_MORE,
  ...MATHEMATICS_11_MORE,
  ...ASTRONOMY_11_MORE,
  ...UNIVERSITY_MORE,
};
