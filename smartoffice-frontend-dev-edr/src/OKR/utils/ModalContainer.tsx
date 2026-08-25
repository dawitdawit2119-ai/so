// components/ModalContainer.tsx
import { createContext, useContext, useState, ReactNode } from "react";

interface ModalContextType {
  openModal: (modal: ReactNode) => void;
  closeModal: () => void;
  closeAllModals: () => void;
}

const ModalContext = createContext<ModalContextType | undefined>(undefined);

export function ModalContainer({ children }: { children: ReactNode }) {
  const [modalStack, setModalStack] = useState<ReactNode[]>([]);

  const openModal = (modal: ReactNode) => {
    setModalStack((prev) => [...prev, modal]);
  };

  const closeModal = () => {
    setModalStack((prev) => prev.slice(0, -1));
  };

  const closeAllModals = () => {
    setModalStack([]);
  };

  const currentModal = modalStack[modalStack.length - 1];

  return (
    <ModalContext.Provider value={{ openModal, closeModal, closeAllModals }}>
      {children}
      {/* Render modals */}
      {modalStack.map((modal, index) => (
        <div key={index}>{modal}</div>
      ))}
    </ModalContext.Provider>
  );
}

export function useModal() {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error("useModal must be used within ModalContainer");
  }
  return context;
}