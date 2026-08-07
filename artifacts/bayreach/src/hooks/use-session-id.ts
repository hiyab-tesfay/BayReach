import { useState, useEffect } from "react";

export function useSessionId() {
  const [sessionId, setSessionId] = useState<string>("");

  useEffect(() => {
    let id = localStorage.getItem("bayreach_session_id");
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("bayreach_session_id", id);
    }
    setSessionId(id);
  }, []);

  return sessionId;
}
