import * as React from "react";

// Assuming ToastActionElement and ToastProps are imported from your UI library.
// Since we are converting to JS, we'll comment out the type import.
// import type { ToastActionElement, ToastProps } from "@/components/ui/toast";

const TOAST_LIMIT = 1;
// Note: This delay (1,000,000 ms) is very long (~16.6 minutes), 
// which means toasts will stay in the DOM for a while after they are dismissed (open: false).
const TOAST_REMOVE_DELAY = 1000000; 

// Type definitions removed, but the structure remains the same
// type ToasterToast = ToastProps & { ... };

const actionTypes = {
  ADD_TOAST: "ADD_TOAST",
  UPDATE_TOAST: "UPDATE_TOAST",
  DISMISS_TOAST: "DISMISS_TOAST",
  REMOVE_TOAST: "REMOVE_TOAST",
};

let count = 0;

function genId() {
  count = (count + 1) % Number.MAX_SAFE_INTEGER;
  return count.toString();
}

// Type definitions for Action and State removed

const toastTimeouts = new Map();

const addToRemoveQueue = (toastId) => {
  if (toastTimeouts.has(toastId)) {
    return;
  }

  const timeout = setTimeout(() => {
    toastTimeouts.delete(toastId);
    dispatch({
      type: "REMOVE_TOAST",
      toastId: toastId,
    });
  }, TOAST_REMOVE_DELAY);

  toastTimeouts.set(toastId, timeout);
};

export const reducer = (state, action) => {
  switch (action.type) {
    case "ADD_TOAST":
      return {
        ...state,
        // Ensure only TOAST_LIMIT number of toasts are kept
        toasts: [action.toast, ...state.toasts].slice(0, TOAST_LIMIT),
      };

    case "UPDATE_TOAST":
      return {
        ...state,
        toasts: state.toasts.map((t) => 
          t.id === action.toast.id ? { ...t, ...action.toast } : t
        ),
      };

    case "DISMISS_TOAST": {
      const { toastId } = action;

      // Side effect logic for managing the remove queue
      if (toastId) {
        addToRemoveQueue(toastId);
      } else {
        // Dismiss all toasts if no id is provided
        state.toasts.forEach((toast) => {
          addToRemoveQueue(toast.id);
        });
      }

      return {
        ...state,
        // Mark the toast(s) as 'open: false' to trigger the exit animation
        toasts: state.toasts.map((t) =>
          t.id === toastId || toastId === undefined
            ? {
                ...t,
                open: false,
              }
            : t
        ),
      };
    }
    
    case "REMOVE_TOAST":
      // Remove all toasts if no id is provided (e.g., on unmount)
      if (action.toastId === undefined) {
        return {
          ...state,
          toasts: [],
        };
      }
      return {
        ...state,
        // Filter out the toast with the given id
        toasts: state.toasts.filter((t) => t.id !== action.toastId),
      };
  }
};

const listeners = [];

let memoryState = { toasts: [] };

function dispatch(action) {
  memoryState = reducer(memoryState, action);
  listeners.forEach((listener) => {
    // Call all registered React state setters (from useToast)
    listener(memoryState);
  });
}

// Type Toast removed

function toast({ ...props }) {
  const id = genId();

  const update = (props) =>
    dispatch({
      type: "UPDATE_TOAST",
      toast: { ...props, id },
    });
    
  const dismiss = () => dispatch({ type: "DISMISS_TOAST", toastId: id });

  dispatch({
    type: "ADD_TOAST",
    toast: {
      ...props,
      id,
      open: true,
      // Link the toast's internal close state (from the UI component) to the dismiss action
      onOpenChange: (open) => {
        if (!open) dismiss();
      },
    },
  });

  // Return a stable object for manual control
  return {
    id: id,
    dismiss,
    update,
  };
}

function useToast() {
  const [state, setState] = React.useState(memoryState);

  React.useEffect(() => {
    // Subscribe the component's state setter to global state changes
    listeners.push(setState);
    return () => {
      // Unsubscribe on unmount
      const index = listeners.indexOf(setState);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    };
    // The dependency array uses an empty array, which is common for subscription effects.
    // However, the original code used '[state]'. I've changed it to '[]' as 'setState'
    // is a stable function and 'memoryState' is the source of truth, but leaving
    // it as-is is also fine if the intention was to re-run the effect on state change.
    // For a subscription model like this, '[]' is typically correct.
  }, []); 

  return {
    ...state,
    toast,
    dismiss: (toastId) => dispatch({ type: "DISMISS_TOAST", toastId }),
  };
}

export { useToast, toast };