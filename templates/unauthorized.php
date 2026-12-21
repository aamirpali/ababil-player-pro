<?php if ( ! defined( 'ABSPATH' ) ) { exit; } // Exit if accessed directly. ?>
<figure class="wp-block-video ababil-unauthorized" style="<?php echo esc_attr($data['styles']) ?>">
  <ababil-video-curtain-ui>
    <span><?php esc_html_e('Please login for access.', 'ababil-player-pro') ?></span>
    <ababil-player-pro-button full type="primary" href="<?php echo esc_url(wp_login_url()); ?>">
      <?php esc_html_e('Login', 'ababil-player-pro'); ?>
    </ababil-player-pro-button>
  </ababil-video-curtain-ui>
</figure>