import { __ } from "@wordpress/i18n";
import { Button, Flex, Modal, TextControl } from "@wordpress/components";
import { useState } from "@wordpress/element";

export default ({ onCreate, onRequestClose }) => {
  const [title, setTitle] = useState("");

  return (
    <Modal
      title={__("Add New Playlist Item", "ababil-player-pro")}
      onRequestClose={onRequestClose}
    >
      <Flex direction="column" gap={4}>
        <TextControl
          value={title}
          onChange={(title) => setTitle(title)}
          placeholder={__("Title", "ababil-player-pro")}
          required
          label={__("Title", "ababil-player-pro")}
          autoFocus
        />
        <Flex justify="start" align="center">
          <Button
            style={{ margin: 0 }}
            variant="primary"
            onClick={() => onCreate(title)}
          >
            {__("Create", "ababil-player-pro")}
          </Button>
          <Button
            variant="tertiary"
            style={{ margin: 0 }}
            onClick={onRequestClose}
          >
            {__("Cancel", "ababil-player-pro")}
          </Button>
        </Flex>
      </Flex>
    </Modal>
  );
};
