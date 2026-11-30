/**
 * Parses an admin toast message into structured activity metadata
 * and dispatches the global `showToast` event for activity logging.
 */
export function dispatchAdminToastActivity(
  toast: { message: string; type: string },
  currentAdmin: { fullName?: string; username?: string } | null
): void {
  const message = toast.message.toLowerCase();

  let action = 'unknown';
  if (message.includes('created') || message.includes('added') || message.includes('published') || message.includes('imported')) {
    action = 'created';
  } else if (
    message.includes('updated') ||
    message.includes('modified') ||
    message.includes('changed') ||
    message.includes('approved') ||
    message.includes('rejected')
  ) {
    action = 'updated';
  } else if (message.includes('deleted') || message.includes('removed')) {
    action = 'deleted';
  }

  let section = 'admin';
  if (message.includes('page') || message.includes('praise night')) {
    section = 'pages';
  } else if (message.includes('category')) {
    section = 'categories';
  } else if (message.includes('song') || message.includes('history')) {
    section = 'songs';
  } else if (message.includes('subgroup') || message.includes('sub-group')) {
    section = 'subgroups';
  } else if (message.includes('master library')) {
    section = 'master_library';
  } else if (message.includes('media')) {
    section = 'media';
  }

  const nameMatch = toast.message.match(/["']([^"']+)["']/);
  const itemName = nameMatch ? nameMatch[1] : null;

  const userName =
    currentAdmin?.fullName ||
    currentAdmin?.username ||
    (typeof localStorage !== 'undefined' ? localStorage.getItem('userName') || localStorage.getItem('userEmail') : null) ||
    'Admin';

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('showToast', {
        detail: {
          message: toast.message,
          type: toast.type,
          userName,
          action,
          section,
          itemName,
        },
      })
    );
  }
}

