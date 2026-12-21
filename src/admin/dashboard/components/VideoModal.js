import React, { useEffect, useRef } from "react";
import { __ } from "@wordpress/i18n";
import { Dialog, Text, Button } from "@bsf/force-ui";
import { X } from "lucide-react";

// The bundled introduction video was a third-party branded clip and has
// been removed. Keep the modal as a simple placeholder.
const YOUTUBE_EMBED_URL = "";

const VideoModal = ({ isOpen, onClose, triggerRef }) => {
  const closeRef = useRef(null);
  const wasOpenRef = useRef(false);

  // Restore focus to the trigger element only when modal transitions from open to closed
  useEffect(() => {
    if (wasOpenRef.current && !isOpen) {
      triggerRef?.current?.focus();
    }
    wasOpenRef.current = isOpen;
  }, [isOpen, triggerRef]);

  // Move focus to the close button when the modal opens
  useEffect(() => {
    if (isOpen) {
      // Small delay to let Dialog render before focusing
      const id = requestAnimationFrame(() => closeRef.current?.focus());
      return () => cancelAnimationFrame(id);
    }
  }, [isOpen]);

  return (
    <Dialog
      design="simple"
      exitOnClickOutside
      exitOnEsc
      scrollLock
      open={isOpen}
      setOpen={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Backdrop className="bg-black bg-opacity-70" />
      <Dialog.Panel
        className="bg-transparent shadow-none border-none max-w-[80vw] w-full p-0 overflow-visible gap-2"
        aria-label={__("Introduction video", "ababil-player-pro")}
      >
        <div className="flex justify-end items-center gap-2 text-text-inverse">
          <Text as="span" size="sm" weight="medium" className="text-text-inverse">
            {__("Esc", "ababil-player-pro")}
          </Text>
          <Button
            ref={closeRef}
            variant="ghost"
            size="sm"
            className="cursor-pointer bg-transparent border-none text-text-inverse hover:bg-transparent focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-transparent min-w-6 min-h-6"
            onClick={onClose}
            aria-label={__("Close video (Esc)", "ababil-player-pro")}
            icon={<X size={20} />}
          />
        </div>
        <div className="w-full lg:h-188 sm:h-120 h-60 rounded-lg border-0 bg-background-primary flex items-center justify-center">
          <Text as="span" size="md" weight="medium">
            {__("Video coming soon", "ababil-player-pro")}
          </Text>
        </div>
      </Dialog.Panel>
    </Dialog>
  );
};

export default VideoModal;
