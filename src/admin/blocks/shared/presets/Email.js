/**
 * WordPress dependencies
 */
import { __ } from "@wordpress/i18n";
import {
  ToggleControl,
  BaseControl,
  RangeControl,
  TextControl,
  Button,
  Flex,
  TextareaControl,
  Notice,
} from "@wordpress/components";
import { useSelect } from "@wordpress/data";

import ChooseProvider from "./parts/ChooseProvider";
import ColorPopup from "../components/ColorPopup";

import "./Email.scss";

export default function Email({ state, updateState, className }) {
  const { email_collection, cta } = state;

  const branding = useSelect((select) => {
    return select("ababil-player-pro/player").branding();
  });

  const updateEmailState = (updated) => {
    updateState({
      ...state,
      email_collection: {
        ...email_collection,
        ...updated,
      },
    });
  };

  const disableCTA = () => {
    updateState({
      ...state,
      cta: {
        ...cta,
        ...{ enabled: false },
      },
    });
  };

  return (
    <div className={className}>
      <BaseControl>
        <h3>{__("Email Capture", "ababil-player-pro")}</h3>
      </BaseControl>
      <BaseControl className="ababil-player-pro__control--large-play">
        <ToggleControl
          label={__("Enable", "ababil-player-pro")}
          help={__(
            "Show an email collection form and message over your player.",
            "ababil-player-pro"
          )}
          onChange={(enabled) => {
            updateEmailState({
              enabled,
            });
          }}
          checked={email_collection?.enabled}
        />
      </BaseControl>
      {!!email_collection?.enabled && (
        <>
          <BaseControl
            className="ababil-player-pro__control--percentage-watched ababil-email__range"
          >
            <RangeControl
              label={__("Display At (Percentage)", "ababil-player-pro")}
              labelPosition="top"
              onChange={(percentage) => {
                updateEmailState({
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
              value={email_collection?.percentage || 0}
              className="ababil-email__slider-fix"
            />
          </BaseControl>

          {cta?.enabled && email_collection?.percentage === cta?.percentage && (
            <Notice
              className="ababil-email__notice"
              status="warning"
              isDismissible={false}
            >
              {__(
                "You already have a Call To Action set display at the same time.",
                "ababil-player-pro"
              )}
              <Button
                onClick={disableCTA}
                isLink
                className="ababil-email__button"
              >
                {__("Disable Call To Action", "ababil-player-pro")}
              </Button>
            </Notice>
          )}

          <BaseControl className="ababil-player-pro__control--large-play">
            <ToggleControl
              label={__("Allow Skipping", "ababil-player-pro")}
              help={__("Let the viewer skip", "ababil-player-pro")}
              onChange={(allow_skip) => {
                updateEmailState({
                  allow_skip,
                });
              }}
              checked={email_collection?.allow_skip}
            />
          </BaseControl>

          <BaseControl className="ababil-player-pro__control--large-play">
            <TextareaControl
              label={__("Headline", "ababil-player-pro")}
              help={__("The headline for your form.", "ababil-player-pro")}
              value={email_collection?.headline}
              onChange={(headline) => {
                updateEmailState({
                  headline,
                });
              }}
            />
          </BaseControl>

          <BaseControl className="ababil-player-pro__control--large-play">
            <TextareaControl
              label={__("Bottom Text", "ababil-player-pro")}
              help={__(
                "Text displayed below the form. HTML allowed.",
                "ababil-player-pro"
              )}
              value={email_collection?.bottom_text}
              onChange={(bottom_text) => {
                updateEmailState({
                  bottom_text,
                });
              }}
            />
          </BaseControl>

          <BaseControl className="ababil-player-pro__control--large-play">
            <TextControl
              label={__("Play Button Text", "ababil-player-pro")}
              help={<p>{__("Submit button text", "ababil-player-pro")}</p>}
              value={email_collection?.button_text}
              onChange={(button_text) => updateEmailState({ button_text })}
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
                  updateEmailState({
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
                  updateEmailState({
                    button_text_color: value && value.hex,
                  })
                }
              />
            </Flex>
          </BaseControl>

          <h3>{__("Integrate", "ababil-player-pro")}</h3>
          <BaseControl>
            <ChooseProvider
              updateEmailState={updateEmailState}
              options={email_collection}
            />
          </BaseControl>

          <h3>{__("Style", "ababil-player-pro")}</h3>

          <BaseControl>
            <RangeControl
              label={__("Round Corners", "ababil-player-pro")}
              help={__("Border radius of form elements.", "ababil-player-pro")}
              value={email_collection?.border_radius || 0}
              onChange={(border_radius) => updateEmailState({ border_radius })}
              min={0}
              max={25}
              className="ababil-email__range-small"
            />
          </BaseControl>
        </>
      )}
    </div>
  );
}
