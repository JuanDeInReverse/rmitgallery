import useWorld from "./useWorld";

// Props to spread onto any <input>/<textarea> inside an overlay panel so that
// typing does not trigger game keyboard shortcuts nor move the avatar.
// - onFocus/onBlur toggle the `inputFocused` store flag (Experience.jsx uses it
//   to disable the SimpleCharacter movement while typing).
// - onKeyDown stops the event from bubbling to the window-level listeners.
export const useInputGuard = () => {
  const setInputFocused = useWorld((state) => state.setInputFocused);
  return {
    onFocus: () => setInputFocused(true),
    onBlur: () => setInputFocused(false),
    onKeyDown: (e) => e.stopPropagation(),
  };
};
