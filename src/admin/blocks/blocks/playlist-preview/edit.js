import {
  InnerBlocks,
  useBlockProps,
  useInnerBlocksProps,
} from "@wordpress/block-editor";
export default () => {
  const blockProps = useBlockProps({ slot: "preview" });
  const innerBlocksProps = useInnerBlocksProps(blockProps, {
    renderAppender: InnerBlocks.ButtonBlockAppender,
    templateLock: "all",
    template: [["ababil-player-pro/reusable-display"]],
    allowedBlocks: ["ababil-player-pro/reusable-display"],
  });

  return <div {...innerBlocksProps}></div>;
};
