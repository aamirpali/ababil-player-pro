const { Modal, Button } = wp.components;
const { dispatch, useSelect } = wp.data;
import { __ } from "@wordpress/i18n";
import ProBadge from "@/admin/blocks/shared/components/ProBadge";
import useUpgradeCTA from "@/admin/dashboard/hooks/useUpgradeCTA";

export default function () {
  const closeModal = () => {
    dispatch("ababil-player-pro/player").setProModal(false);
  };

  const open = useSelect((select) => {
    return select("ababil-player-pro/player").proModal();
  });

  // Block editor is outside the dashboard SPA — no router history available.
  // The hook falls back to a hard navigation for the License Settings href.
  const { label, href, isProActive } = useUpgradeCTA();

  const body = isProActive
    ? __(
        "Activate your Pro license to unlock this feature.",
        "ababil-player-pro"
      )
    : __(
        "Get this feature and more with the Pro version of Ababil Player Pro!",
        "ababil-player-pro"
      );

  return open ? (
    <Modal title={__("Pro Feature", "ababil-player-pro")} onRequestClose={closeModal}>
      <h2>
        {__("Unlock Ababil Player Pro", "ababil-player-pro")} <ProBadge />
      </h2>
      <p>{body}</p>
      <Button
        href={href}
        target={isProActive ? "_self" : "_blank"}
        isPrimary
      >
        {label}
      </Button>
    </Modal>
  ) : (
    ""
  );
}
