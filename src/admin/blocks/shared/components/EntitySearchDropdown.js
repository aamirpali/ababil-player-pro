import {
  Spinner,
  Button,
  MenuGroup,
  MenuItem,
  Dropdown,
  Disabled,
} from "@wordpress/components";
import { __ } from "@wordpress/i18n";
import { SearchControl } from "@wordpress/components";
import "./EntitySearchDropdown.scss";

const EntitySearchDropdown = ({
  options,
  isLoading,
  hasMore,
  search,
  onSearch,
  onSelect,
  onNextPage,
  onCreate,
  onOpen,
  renderItem = null,
  ...dropdownProps
}) => {
  const renderContent = () => {
    if (isLoading && !options.length)
      return (
        <MenuGroup>
          <MenuItem>
            <Spinner />
          </MenuItem>
        </MenuGroup>
      );
    if (!options.length) {
      return (
        <MenuGroup>
          <MenuItem>{__("None found.", "ababil-player-pro")}</MenuItem>
        </MenuGroup>
      );
    }
    return (
      <>
        {!!onCreate && (
          <MenuGroup>
            <MenuItem
              icon={
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="ababil-entity-search__icon"
                >
                  <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
                </svg>
              }
              iconPosition="left"
              onClick={onCreate}
            >
              {__("Add New", "ababil-player-pro")}
            </MenuItem>
          </MenuGroup>
        )}

        {!options.length && search ? (
          <Disabled>
            <MenuItem>{__("None found.", "ababil-player-pro")}</MenuItem>
          </Disabled>
        ) : (
          <MenuGroup>
            {(options || []).map((item) => {
              if (renderItem) return renderItem({ item, onSelect });
              return (
                <MenuItem
                  icon={item?.icon}
                  iconPosition="left"
                  onClick={() => onSelect(item)}
                  {...item}
                >
                  {item?.title || "Untitled"}
                </MenuItem>
              );
            })}
          </MenuGroup>
        )}
        {hasMore && options.length && (
          <div className="ababil-entity-search__load-more">
            <Button
              variant="secondary"
              size={"small"}
              onClick={onNextPage}
              isBusy={isLoading}
            >
              {__("Load More", "ababil-player-pro")}
            </Button>
          </div>
        )}
      </>
    );
  };

  return (
    <div className="pp_search_dropdown_container ababil-entity-search__container">
      <Dropdown
        onToggle={(open) => onOpen(open)}
        renderContent={() => (
          <div className="ababil-entity-search__content">
            <SearchControl
              placeholder={__("Search...", "ababil-player-pro")}
              value={search}
              onChange={onSearch}
              className="ababil-entity-search__search"
            />
            {renderContent()}
          </div>
        )}
        {...dropdownProps}
      />
    </div>
  );
};

export default EntitySearchDropdown;
