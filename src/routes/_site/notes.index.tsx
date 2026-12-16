import { createFileRoute } from '@tanstack/react-router';
import { NoteListPage } from '@/pages/note';

export const Route = createFileRoute('/_site/notes/')({ component: NoteListPage });
