import { useEffect, useRef } from 'react';

const APP_NAME = 'Orbit';

export function useDocumentTitle(title: string, retainOnUnmount: boolean = false) {
  const defaultTitle = useRef(document.title);

  useEffect(() => {
    document.title = title ? `${title} | ${APP_NAME}` : APP_NAME;

    return () => {
      if (!retainOnUnmount) {
        document.title = defaultTitle.current;
      }
    };
  }, [title, retainOnUnmount]);
}

// Helper to format notification badge in title
export function useNotificationTitle(count: number, baseTitle: string) {
  useDocumentTitle(count > 0 ? `(${count}) ${baseTitle}` : baseTitle);
}
