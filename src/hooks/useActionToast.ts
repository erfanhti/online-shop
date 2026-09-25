"use client";

import { useEffect } from "react";
import toast from "react-hot-toast";

interface ActionToastState {
  success: boolean;
  message?: string;
  actionId?: string | null;
}

const STORAGE_KEY = "consumed-action-toasts";

function getConsumedActionIds(): Set<string> {
  try {
    const value = sessionStorage.getItem(STORAGE_KEY);

    if (!value) {
      return new Set();
    }

    const parsed: unknown = JSON.parse(value);

    if (!Array.isArray(parsed)) {
      return new Set();
    }

    return new Set(
      parsed.filter((item): item is string => typeof item === "string"),
    );
  } catch {
    return new Set();
  }
}

function markActionAsConsumed(actionId: string) {
  try {
    const consumed = getConsumedActionIds();

    consumed.add(actionId);

    sessionStorage.setItem(STORAGE_KEY, JSON.stringify([...consumed]));
  } catch {
    // sessionStorage در صورت عدم دسترسی نادیده گرفته می‌شود.
  }
}

export function useActionToast(state: ActionToastState, duration = 2000): void {
  useEffect(() => {
    /*
     * فقط Actionهایی که actionId دارند
     * می‌توانند toast ایجاد کنند.
     */
    if (!state.actionId || !state.message) {
      return;
    }

    const consumed = getConsumedActionIds();

    /*
     * اگر این Action قبلاً مصرف شده،
     * حتی بعد از navigation و remount هم
     * دوباره toast نمایش داده نمی‌شود.
     */
    if (consumed.has(state.actionId)) {
      return;
    }

    /*
     * قبل از نمایش toast آن را consumed می‌کنیم.
     */
    markActionAsConsumed(state.actionId);

    if (state.success) {
      toast.success(state.message, {
        duration,
      });
    } else {
      toast.error(state.message, {
        duration,
      });
    }
  }, [state.actionId, state.success, state.message, duration]);
}

