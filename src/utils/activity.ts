import type { NewsArticle } from '../types/news';

/** Everything the activity log records. Keep in step with the `activity` rule in `firestore.rules`. */
export const ACTIVITY_LABELS = {
  created: 'Created a story',
  edited: 'Edited a story',
  submitted: 'Sent a story for review',
  published: 'Published a story',
  scheduled: 'Scheduled a story',
  unpublished: 'Unpublished a story',
  trashed: 'Moved a story to the trash',
  restored: 'Restored a story',
  deleted: 'Deleted a story for good',
  staff_added: 'Added a member',
  staff_role: 'Changed a role',
  staff_suspended: 'Suspended a member',
  staff_activated: 'Re-activated a member',
  staff_removed: 'Removed a member',
  settings_saved: 'Saved site settings',
  ads_saved: 'Saved advertisements',
  media_uploaded: 'Uploaded a file',
  media_removed: 'Removed a file from the library',
  settings_exported: 'Downloaded the site settings',
  settings_imported: 'Imported site settings',
  settings_restored: 'Restored site settings from a backup',
  stories_exported: 'Downloaded the stories',
} as const;
export type ActivityAction = keyof typeof ACTIVITY_LABELS;

/** What a save did to a story, from its status before and after. */
export function articleAction(prev: Pick<NewsArticle, 'status'> | undefined, next: Partial<Pick<NewsArticle, 'status'>>): ActivityAction {
  const to = next.status ?? prev?.status;
  if (!prev) return to === 'published' ? 'published' : to === 'scheduled' ? 'scheduled' : to === 'pending_review' ? 'submitted' : 'created';
  if (to === prev.status) return 'edited';
  if (to === 'published') return 'published';
  if (to === 'scheduled') return 'scheduled';
  if (to === 'pending_review') return 'submitted';
  if (to === 'trash') return 'trashed';
  if (prev.status === 'trash') return 'restored';
  if (prev.status === 'published' || prev.status === 'scheduled') return 'unpublished';
  return 'edited';
}
