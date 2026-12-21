import {
  Flex
} from "@wordpress/components";
import { __ } from "@wordpress/i18n";
import "./Separator.scss";

const Separator = ({ icon }) => {
  return (
    <Flex
      align="center"
      className="ababil-separator"
    >
      <span className="ababil-separator__line">
        {icon}
      </span>
      <span>{__('or', 'ababil-player-pro')}</span>
      <span className="ababil-separator__line">
        {icon}
      </span>
    </Flex>
  );
};

export default Separator;
