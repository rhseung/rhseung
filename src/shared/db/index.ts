export type { Localized, YearMonth } from './columns';
export type {
  Award,
  Contribution,
  Backlink,
  LinkKind,
  Note,
  NoteBody,
  NoteEntry,
  Position,
  PostEntry,
  Project,
  ProjectCategory,
  Relation,
  RenderedBody,
  SvgIcon,
} from './content-types';
export type { ContentLink } from './schema';
export {
  awards,
  contributions,
  linkKinds,
  noteBodies,
  notes,
  positions,
  postBodies,
  posts,
  projectBodies,
  projectCategories,
  projects,
  relations,
} from 'virtual:content';
export { relatedSlugs } from './relations';
