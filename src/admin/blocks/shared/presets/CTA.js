/**
 * WordPress dependencies
 */
import { __ } from "@wordpress/i18n";
import {
  ToggleControl,
  BaseControl,
  RangeControl,
  TextControl,
  Flex,
  Button,
  TextareaControl,
  Notice,
} from "@wordpress/components";
import { useEffect } from "@wordpress/element";
import { useSelect } from "@wordpress/data";

import UrlSelect from "../components/UrlSelect";
import ColorPopup from "../components/ColorPopup";

import "./CTA.scss";

function CTA({ state, updateState, className }) {
  const { cta, email_collection } = state;

  const branding = useSelect((select) => {
    return select("ababil-player-pro/player").branding();
  });

  // set defaults
  const defaults = {
    percentage: 100,
    show_rewatch: true,
    show_skip: true,
    headline: __("Want to learn more?", "ababil-player-pro"),
    show_button: true,
    button_text: __("Click Here", "ababil-player-pro"),
    button_link: {
      opensInNewTab: true,
    },
  };
  useEffect(() => {
    Object.keys(defaults).forEach((key) => {
      if (state?.cta?.[key] === undefined) {
        updateCTAState({
          [key]: defaults[key],
        });
      }
    });
  }, [state]);

  const updateCTAState = (updated) => {
    updateState({
      ...state,
      cta: {
        ...cta,
        ...updated,
      },
    });
  };

  const disableEmailCapture = () => {
    updateState({
      ...state,
      email_collection: {
        ...email_collection,
        ...{ enabled: false },
      },
    });
  };

  return (
    <div className={className}>
      <BaseControl>
        <h3>{__("Call To Action", "ababil-player-pro")}</h3>
      </BaseControl>
      <BaseControl className="ababil-player-pro__control--large-play">
        <ToggleControl
          label={__("Enable", "ababil-player-pro")}
          help={__(
            "Show a call to action message and button over your player.",
            "ababil-player-pro"
          )}
          onChange={(enabled) => {
            updateCTAState({
              enabled,
            });
          }}
          checked={cta?.enabled}
        />
      </BaseControl>
      {!!cta?.enabled && (
        <>
          <BaseControl
            className="ababil-player-pro__control--percentage-watched ababil-cta__range"
          >
            <RangeControl
              label={__("Display At (Percentage)", "ababil-player-pro")}
              labelPosition="top"
              onChange={(percentage) => {
                updateCTAState({
                  percentage,
                });
              }}
              marks={[
                {
                  value: 0,
                  label: __("Start", "ababil-player-pro"),
                },
                {
                  value: 50,
                  label: __("50% Watched", "ababil-player-pro"),
                },
                {
                  value: 100,
                  label: __("End", "ababil-player-pro"),
                },
              ]}
              shiftStep={5}
              value={cta?.percentage}
              className="ababil-cta__slider-fix"
            />
          </BaseControl>

          {email_collection?.enabled &&
            email_collection?.percentage === cta?.percentage && (
              <Notice
                className="ababil-cta__notice"
                status="warning"
                isDismissible={false}
              >
                {__(
                  "You already have an email capture set display at the same time.",
                  "ababil-player-pro"
                )}
                <Button
                  onClick={disableEmailCapture}
                  isLink
                  className="ababil-cta__button"
                >
                  {__("Disable Email Capture", "ababil-player-pro")}
                </Button>
              </Notice>
            )}

          {cta?.percentage === 100 ? (
            <BaseControl className="ababil-player-pro__control--show-rewatch">
              <ToggleControl
                label={__("Show Rewatch Button", "ababil-player-pro")}
                help={__(
                  "Show a rewatch button at the end of the player.",
                  "ababil-player-pro"
                )}
                onChange={(show_rewatch) => {
                  updateCTAState({
                    show_rewatch,
                  });
                }}
                checked={cta?.show_rewatch}
              />
            </BaseControl>
          ) : (
            <BaseControl className="ababil-player-pro__control--show-skip">
              <ToggleControl
                label={__("Allow Skipping", "ababil-player-pro")}
                help={__(
                  "Let the user continue watching the player.",
                  "ababil-player-pro"
                )}
                onChange={(show_skip) => {
                  updateCTAState({
                    show_skip,
                  });
                }}
                checked={cta?.show_skip}
              />
            </BaseControl>
          )}

          <BaseControl className="ababil-player-pro__control--button-link">
            <BaseControl.VisualLabel>
              <p> {__("Link", "ababil-player-pro")}</p>
            </BaseControl.VisualLabel>
            <UrlSelect
              setSettings={(val) => {
                updateCTAState({
                  button_link: val,
                });
              }}
              settings={cta?.button_link || {}}
            />
          </BaseControl>

          <BaseControl className="ababil-player-pro__control--headline">
            <TextareaControl
              label={__("Headline", "ababil-player-pro")}
              help={__("The headline for your form.", "ababil-player-pro")}
              value={cta?.headline}
              onChange={(headline) => {
                updateCTAState({
                  headline,
                });
              }}
            />
          </BaseControl>

          <BaseControl className="ababil-player-pro__control--bottom-text">
            <TextareaControl
              label={__("Bottom Text", "ababil-player-pro")}
              help={__(
                "Text displayed below the form. HTML allowed.",
                "ababil-player-pro"
              )}
              value={cta?.bottom_text}
              onChange={(bottom_text) => {
                updateCTAState({
                  bottom_text,
                });
              }}
            />
          </BaseControl>

          <BaseControl className="ababil-player-pro__control--show-button">
            <ToggleControl
              label={__("Show Button", "ababil-player-pro")}
              help={__("Show a call to action button.", "ababil-player-pro")}
              onChange={(show_button) => {
                updateCTAState({
                  show_button,
                });
              }}
              checked={cta?.show_button}
            />
          </BaseControl>

          {!!cta?.show_button && (
            <div>
              <BaseControl className="ababil-player-pro__control--button-text">
                <TextControl
                  label={__("Button Text", "ababil-player-pro")}
                  help={
                    <p>
                      {__(
                        "Button text for the Call To Action",
                        "ababil-player-pro"
                      )}
                    </p>
                  }
                  value={cta?.button_text}
                  onChange={(button_text) => updateCTAState({ button_text })}
                />
              </BaseControl>

              <h3>{__("Style", "ababil-player-pro")}</h3>

              <BaseControl>
                <RangeControl
                  label={__("Round Corners", "ababil-player-pro")}
                  help={__("Border radius of form elements.", "ababil-player-pro")}
                  value={cta?.button_radius || 0}
                  onChange={(button_radius) =>
                    updateCTAState({ button_radius })
                  }
                  min={0}
                  max={25}
                  className="ababil-cta__range-small"
                />
              </BaseControl>

              <BaseControl className="ababil-player-pro__control--button-color">
                <Flex>
                  <BaseControl.VisualLabel>
                    {__("Button Color", "ababil-player-pro")}
                  </BaseControl.VisualLabel>
                  <ColorPopup
                    color={cta?.button_color || branding?.color}
                    setColor={(value) =>
                      updateCTAState({
                        button_color: value && value.hex,
                      })
                    }
                  />
                </Flex>
              </BaseControl>
              <BaseControl className="ababil-player-pro__control--button-text-color">
                <Flex>
                  <BaseControl.VisualLabel>
                    {__("Button Text Color", "ababil-player-pro")}
                  </BaseControl.VisualLabel>
                  <ColorPopup
                    color={cta?.button_text_color || "#ffffff"}
                    setColor={(value) =>
                      updateCTAState({
                        button_text_color: value && value.hex,
                      })
                    }
                  />
                </Flex>
              </BaseControl>
            </div>
          )}
          <BaseControl>
            <RangeControl
              label={__("Background Opacity", "ababil-player-pro")}
              help={__(
                "Opacity percentage of the cover background.",
                "ababil-player-pro"
              )}
              value={cta?.background_opacity || 75}
              onChange={(background_opacity) =>
                updateCTAState({ background_opacity })
              }
              min={0}
              max={100}
              className="ababil-cta__range-small"
            />
          </BaseControl>
        </>
      )}
    </div>
  );
}

CTA.defaultProps = {
  catName: "Sandy",
  eyeColor: "deepblue",
  age: "120",
};

export default CTA;
