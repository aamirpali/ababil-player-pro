import { Flex } from "@wordpress/components";
import { __ } from "@wordpress/i18n";
import ProBadge from "../../components/ProBadge";
import "./VideoProvider.scss";

const VideoProvider = ({ provider, icon, onSelect, pro }) => {
  return (
    <Flex direction="column" gap="14px" onClick={onSelect}>
      <Flex
        className="ababil-video-provider__icon-box"
        justify="center"
        align="center"
      >
        {pro && (
          <div className="ababil-video-provider__pro-badge">
            <ProBadge />
          </div>
        )}
        {icon}
      </Flex>
      <Flex
        justify="center"
        className="ababil-video-provider__label"
      >
        <p className="ababil-video-provider__name">
          {provider}
        </p>
      </Flex>
    </Flex>
  );
};

export default VideoProvider;
