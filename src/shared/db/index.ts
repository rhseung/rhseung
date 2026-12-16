export type { Localized, YearMonth } from './columns';
export type {
  Award,
  LinkKind,
  Note,
  Position,
  Project,
  ProjectCategory,
  Relation,
  SvgIcon,
} from './content-types';
export type { ContentLink } from './schema';
export {
  awards,
  linkKinds,
  notes,
  positions,
  projectBodies,
  projectCategories,
  projects,
  relations,
} from 'virtual:content';
export { relatedSlugs } from './relations';
