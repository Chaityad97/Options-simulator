import * as React from "react";
// Assuming useIsMobile is in a separate file like './hooks/useIsMobile'
import { useIsMobile } from "./hooks/useIsMobile"; 

/**
 * A React component that displays different content
 * for mobile and desktop screens using your hook.
 */
export function ConditionalComponent() {
  // 1. Call your custom hook to get the current mobile status
  const isMobile = useIsMobile(); 

  // 2. Use the boolean value 'isMobile' to conditionally render JSX
  return (
    <div style={{ padding: "20px", border: "1px solid #ccc" }}>
      <h2>Screen Size Detector</h2>
      
      {/* Conditionally render content */}
      {isMobile ? (
        // --- Mobile View Content (when screen width is < 768px) ---
        <div style={{ color: "blue", backgroundColor: "#e6f7ff", padding: "10px" }}>
          <p>
            **Hello Mobile User!**
          </p>
          <p>
            This content is optimized for smaller screens. The breakpoint is **768px**.
          </p>
        </div>
      ) : (
        // --- Desktop View Content (when screen width is >= 768px) ---
        <div style={{ color: "green", backgroundColor: "#f6ffed", padding: "10px" }}>
          <p>
            **Welcome Desktop User!**
          </p>
          <p>
            You are viewing the full desktop layout. The breakpoint is **768px**.
          </p>
        </div>
      )}
      
      <p style={{ marginTop: "20px", fontSize: "14px" }}>
        Current screen size: **{isMobile ? "Mobile" : "Desktop"}**
      </p>
    </div>
  );
}

// How you would render this component in your app:
/*
  function App() {
    return (
      <ConditionalComponent />
    );
  }
*/