import { __ } from "@wordpress/i18n";
import { Disabled } from "@wordpress/components";
import { AbabilCtaOverlayUi, AbabilEmailOverlayUi } from "@ababil-player-pro/components-react";
import { timeToSeconds } from "../../util";
import Player from "../Player";
import { useEffect, useState } from "@wordpress/element";

export default ({
  state,
  branding,
  menu,
  src,
  poster,
  currentTime,
  preload,
  mediaTitle,
  overlays,
  isDisabled = true,
}) => {
  const [renderKey, setRenderKey] = useState(1);
  const { email_collection, cta } = state;

  useEffect(() => {
    setRenderKey(renderKey + 1);
  }, [
    state.skin,
    state["play-large"],
    state.rewind,
    state.play,
    state["fast-forward"],
    state.progress,
    state["current-time"],
    state.mute,
    state.volume,
    state.speed,
    state.pip,
    state.fullscreen,
    state.captions,
    state.hide_logo,
  ]);

  const previews = {
    email: !!email_collection?.enabled && (
      <AbabilEmailOverlayUi
        className="email-overlay"
        slot="player-end"
        headline={email_collection?.headline}
        style={{
          "--ababil-player-pro-email-border-radiuss": `${email_collection?.button_radius}px`,
          "--plyr-color-main": state?.background_color || branding?.color,
          ...(email_collection.button_color
            ? {
                "--ababil-player-pro-button-color": `${email_collection.button_color}`,
              }
            : {}),
          ...(email_collection.button_text_color
            ? {
                "--ababil-player-pro-button-text": `${email_collection.button_text_color}`,
              }
            : {}),
        }}
        defaultHeadline={__("Enter your email to play.", "ababil-player-pro")}
        bottomText={email_collection?.bottom_text}
        allowSkip={email_collection?.allow_skip}
        skipText={__("Skip", "ababil-player-pro")}
        buttonText={email_collection?.button_text}
        placeholder={__("Email address", "ababil-player-pro")}
        i18n={window.ababilPlayer.i18n}
        type={"audio"}
      />
    ),
    cta: !!cta?.enabled && (
      <AbabilCtaOverlayUi
        className="cta-overlay"
        style={{
          "--ababil-player-pro-button-border-radius": `${cta.button_radius}px`,
          ...(cta?.background_opacity
            ? {
                "--ababil-player-pro-cta-background-opacity": `${
                  cta?.background_opacity / 100
                }`,
              }
            : {}),
          ...(cta.button_color
            ? {
                "--ababil-player-pro-button-color": `${cta.button_color}`,
              }
            : {}),
          ...(cta.button_text_color
            ? {
                "--ababil-player-pro-button-text": `${cta.button_text_color}`,
              }
            : {}),
        }}
        slot="player-end"
        headline={cta?.headline}
        bottom-text={cta?.bottom_text}
        button-link={cta?.button_link}
        allow-skip={cta?.percentage !== 100 && cta?.show_skip}
        borderRadius={cta?.border_radius}
        allow-rewatch={cta?.percentage === 100 && cta?.show_rewatch}
        skip-text={__("Skip", "ababil-player-pro")}
        show-button={cta?.show_button}
        button-text={cta?.button_text}
        i18n={window.ababilPlayer.i18n}
        type={"audio"}
      />
    ),
  };

  return (
    <Disabled isDisabled={isDisabled} className="disable-player">
      <div className="ababil-player-pro__wrapper">
        <Player
          src={src || "http://something.mp3"}
          classes={`
            ${menu === "cta" && !!cta?.enabled && "cta-active"} 
            ${
              menu === "email" && !!email_collection?.enabled && "email-active"
            }`}
          preset={state}
          branding={branding}
          i18n={ababilPlayerAdmin?.i18n}
          preload={preload}
          attributes={{
            chapters: [],
            poster: poster,
            title: mediaTitle,
          }}
          type={"audio"}
          currentTime={currentTime ? timeToSeconds(currentTime) : ""}
          overlays={overlays}
          key={renderKey}
          adminPreview={previews?.[menu] || ""}
        />
      </div>
    </Disabled>
  );
};
