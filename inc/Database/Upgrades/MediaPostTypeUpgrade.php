<?php
/**
 * One-time rename of the media post type and taxonomy from the legacy
 * `pp_` prefixes to Ababil names.
 *
 * @package AbabilPlayerPro
 * @subpackage Database\Upgrades
 */

namespace AbabilPlayerPro\Database\Upgrades;

defined( 'ABSPATH' ) || exit;

/**
 * Migrates posts, taxonomies, meta and options safely, including serialized
 * values whose length prefixes would break under a plain SQL REPLACE.
 */
class MediaPostTypeUpgrade {

	/**
	 * Option flag set once the migration has completed.
	 */
	const FLAG = 'ababil_player_pro_media_post_type_migrated';

	const OLD_POST_TYPE = 'pp_video_block';
	const NEW_POST_TYPE = 'ababil_video';
	const OLD_TAXONOMY  = 'pp_video_tag';
	const NEW_TAXONOMY  = 'ababil_video_tag';
	const OLD_PAGE_META = '_pp_video_page_id';
	const NEW_PAGE_META = '_ababil_video_page_id';

	/**
	 * Run the migration once.
	 *
	 * Idempotent: every statement is a no-op after the first successful run,
	 * and the flag is only set after the post count is verified.
	 *
	 * @return void
	 */
	public function run() {
		if ( 'yes' === get_option( self::FLAG, 'no' ) ) {
			return;
		}

		global $wpdb;

		// 1. Post type. Verify the row count before marking the migration done.
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- one-time migration.
		$old_count = (int) $wpdb->get_var(
			$wpdb->prepare( "SELECT COUNT(*) FROM {$wpdb->posts} WHERE post_type = %s", self::OLD_POST_TYPE )
		);

		if ( $old_count > 0 ) {
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
			$wpdb->query(
				$wpdb->prepare( "UPDATE {$wpdb->posts} SET post_type = %s WHERE post_type = %s", self::NEW_POST_TYPE, self::OLD_POST_TYPE )
			);

			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
			$new_count = (int) $wpdb->get_var(
				$wpdb->prepare( "SELECT COUNT(*) FROM {$wpdb->posts} WHERE post_type = %s", self::NEW_POST_TYPE )
			);

			// Something went wrong; retry on the next request.
			if ( $new_count < $old_count ) {
				return;
			}
		}

		// 2. Taxonomy name (term ids and relationships stay untouched).
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- one-time migration.
		$wpdb->query(
			$wpdb->prepare( "UPDATE {$wpdb->term_taxonomy} SET taxonomy = %s WHERE taxonomy = %s", self::NEW_TAXONOMY, self::OLD_TAXONOMY )
		);

		$pairs = array(
			self::OLD_POST_TYPE => self::NEW_POST_TYPE,
			self::OLD_TAXONOMY  => self::NEW_TAXONOMY,
		);

		// 3. Post content (block markup / JSON attributes, never PHP-serialized).
		foreach ( $pairs as $old => $new ) {
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
			$wpdb->query(
				$wpdb->prepare(
					"UPDATE {$wpdb->posts} SET post_content = REPLACE(post_content, %s, %s) WHERE post_content LIKE %s",
					$old,
					$new,
					'%' . $wpdb->esc_like( $old ) . '%'
				)
			);
		}

		// 4. Meta and options, unserializing first so lengths stay correct.
		$this->migrateTable( $wpdb->postmeta, 'meta_id', 'meta_value', $pairs );
		$this->migrateTable( $wpdb->termmeta, 'meta_id', 'meta_value', $pairs );
		$this->migrateTable( $wpdb->options, 'option_id', 'option_value', $pairs );

		// 5. Page-link meta key (skip rows that already have the new key).
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
		$wpdb->query(
			$wpdb->prepare(
				"UPDATE {$wpdb->postmeta} AS pm
				LEFT JOIN {$wpdb->postmeta} AS existing
					ON existing.post_id = pm.post_id AND existing.meta_key = %s
				SET pm.meta_key = %s
				WHERE pm.meta_key = %s AND existing.meta_id IS NULL",
				self::NEW_PAGE_META,
				self::NEW_PAGE_META,
				self::OLD_PAGE_META
			)
		);

		// Force WordPress to rebuild the media rewrite rules.
		delete_option( 'rewrite_rules' );
		update_option( self::FLAG, 'yes', false );
	}

	/**
	 * Replace legacy names inside one table column, unserializing values first.
	 *
	 * @param string                $table     Table name (already trusted).
	 * @param string                $id_column Primary key column.
	 * @param string                $value_column Value column.
	 * @param array<string, string> $pairs     Old => new replacements.
	 * @return void
	 */
	private function migrateTable( $table, $id_column, $value_column, $pairs ) {
		global $wpdb;

		$where = array();
		$args  = array();
		foreach ( array_keys( $pairs ) as $old ) {
			$where[] = "{$value_column} LIKE %s";
			$args[]  = '%' . $wpdb->esc_like( $old ) . '%';
		}

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- identifiers are internal constants.
		$rows = $wpdb->get_results(
			$wpdb->prepare(
				"SELECT {$id_column} AS id, {$value_column} AS value FROM {$table} WHERE " . implode( ' OR ', $where ), // phpcs:ignore WordPress.DB.PreparedSQLPlaceholders
				$args
			)
		);

		foreach ( (array) $rows as $row ) {
			$value = maybe_unserialize( $row->value );
			$new   = $this->replaceDeep( $value, $pairs );
			$ser   = maybe_serialize( $new );

			if ( $ser !== $row->value ) {
				// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
				$wpdb->update( $table, array( $value_column => $ser ), array( $id_column => $row->id ) );
			}
		}
	}

	/**
	 * Recursively replace names in strings, arrays and objects.
	 *
	 * @param mixed                 $value Value to walk.
	 * @param array<string, string> $pairs Old => new replacements.
	 * @return mixed
	 */
	private function replaceDeep( $value, $pairs ) {
		if ( is_string( $value ) ) {
			return str_replace( array_keys( $pairs ), array_values( $pairs ), $value );
		}
		if ( is_array( $value ) ) {
			foreach ( $value as $key => $item ) {
				$value[ $key ] = $this->replaceDeep( $item, $pairs );
			}
			return $value;
		}
		if ( is_object( $value ) ) {
			$copy = clone $value;
			foreach ( get_object_vars( $copy ) as $key => $item ) {
				$copy->$key = $this->replaceDeep( $item, $pairs );
			}
			return $copy;
		}
		return $value;
	}
}
