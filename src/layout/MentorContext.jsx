import React, { createContext, useCallback, useContext, useState } from 'react';

const MentorContext = createContext({
  isOpen: false,
  initialPrompt: '',
  openMentor: () => {},
  closeMentor: () => {},
  toggleMentor: () => {},
  clearInitialPrompt: () => {},
});

export function MentorProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [initialPrompt, setInitialPrompt] = useState('');

  const openMentor = useCallback((prompt = '') => {
    if (prompt) setInitialPrompt(prompt);
    setIsOpen(true);
  }, []);

  const closeMentor = useCallback(() => setIsOpen(false), []);
  const toggleMentor = useCallback(() => setIsOpen((v) => !v), []);
  const clearInitialPrompt = useCallback(() => setInitialPrompt(''), []);

  return (
    <MentorContext.Provider
      value={{
        isOpen,
        initialPrompt,
        openMentor,
        closeMentor,
        toggleMentor,
        clearInitialPrompt,
      }}
    >
      {children}
    </MentorContext.Provider>
  );
}

export function useMentor() {
  return useContext(MentorContext);
}
