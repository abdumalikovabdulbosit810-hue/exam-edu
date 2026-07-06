import { useState, useCallback } from "react";
import { ModalContext } from "./modal-context";

export const ModalProvider = ({ children }) => {
  const [modals, setModals] = useState({});

  const openModal = useCallback((id, direction) => {
    setModals((prev) => {
      const newModals = { ...prev };

      if (direction === "rtl") {
        Object.keys(newModals).forEach((key) => {
          if (newModals[key]?.direction === "ltr") {
            newModals[key] = { ...newModals[key], isOpen: false };
          }
        });
      } else if (direction === "ltr") {
        Object.keys(newModals).forEach((key) => {
          if (newModals[key]?.direction === "rtl") {
            newModals[key] = { ...newModals[key], isOpen: false };
          }
        });
      }

      newModals[id] = { isOpen: true, direction };
      return newModals;
    });
  }, []);

  const closeModal = useCallback((id) => {
    setModals((prev) => ({
      ...prev,
      [id]: { ...prev[id], isOpen: false },
    }));
  }, []);

  const closeAllModals = useCallback(() => {
    setModals((prev) => {
      const newModals = { ...prev };
      Object.keys(newModals).forEach((key) => {
        newModals[key] = { ...newModals[key], isOpen: false };
      });
      return newModals;
    });
  }, []);

  const isModalOpen = useCallback(
    (id) => {
      return modals[id]?.isOpen || false;
    },
    [modals],
  );

  const value = {
    openModal,
    closeModal,
    closeAllModals,
    isModalOpen,
    modals,
  };

  return (
    <ModalContext.Provider value={value}>{children}</ModalContext.Provider>
  );
};
