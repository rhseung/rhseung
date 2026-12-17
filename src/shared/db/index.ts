export type { Localized, YearMonth } from './columns';
export type {
  AdminContent,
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
  Research,
  SvgIcon,
} from './content-types';
export type { ContentLink } from './schema';
export {
  awards,
  builtAt,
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
  research,
} from 'virtual:content';
export { relatedSlugs } from './relations';
