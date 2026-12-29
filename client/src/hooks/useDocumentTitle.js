import { useEffect } from "react";

export default function useDocumentTitle(title) {
  useEffect(() => {
    const previous = document.title;
    document.title = title
      ? `${title} | Nexora Logistics`
      : "Nexora Logistics";

    return () => {
      document.title = previous;
    };
  }, [title]);
}
