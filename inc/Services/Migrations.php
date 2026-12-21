<?php

namespace AbabilPlayerPro\Services;

defined( 'ABSPATH' ) || exit;

use AbabilPlayerPro\Database\Migrations as DatabaseMigrations;

class Migrations {


	public function register() {
		DatabaseMigrations::run();
	}
}
